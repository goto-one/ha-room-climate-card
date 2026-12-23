//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     bindEditorEvents
// Date:         2026-12-23
// Return Value: void
// Comments:     Bind resets and live previews; publish settings only on change.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function bindEditorEvents(oEditor)
{
	oEditor.shadowRoot.querySelector('.reset-vent-texts').addEventListener('click', () => oEditor._emit({}, VENT_TEXT_KEYS));
	oEditor.shadowRoot.querySelector('.reset-icons').addEventListener('click', () => oEditor._emit({ room_icon: DEFAULTS.room_icon, room_icon_color: DEFAULTS.room_icon_color, humidity_icon: DEFAULTS.humidity_icon, humidity_icon_color: DEFAULTS.humidity_icon_color }));
	oEditor.shadowRoot.querySelector('.reset-appearance').addEventListener('click', () => oEditor._emit(Object.fromEntries(APPEARANCE_KEYS.map(sKey => [sKey, DEFAULTS[sKey]]))));
	// Preview during dragging; only publish a config change on release.
	oEditor.shadowRoot.addEventListener('input', (oEvent) =>
	{
		const oInput = oEvent.target;
		if (oEditor._syncing || !(oInput instanceof HTMLInputElement) || !APPEARANCE_KEYS.includes(oInput.dataset.key))
		{
			return;
		}
		const sKey = oInput.dataset.key;
		const vValue = oInput.type === 'checkbox' ? oInput.checked : oInput.value;
		syncAppearancePreview(oEditor, configWithDefaults({ ...oEditor._config, [sKey]: vValue }));
	});
	oEditor.shadowRoot.querySelector('.reset-gradient').addEventListener('click', () => oEditor._emit(Object.fromEntries(GRADIENT_KEYS.map(sKey => [sKey, DEFAULTS[sKey]]))));
	oEditor.shadowRoot.querySelector('.gradient-test').addEventListener('input', () => syncGradientPreview(oEditor, configWithDefaults(oEditor._config)));
	oEditor.shadowRoot.addEventListener('input', oEvent =>
	{
		const sKey = oEvent.target.dataset?.key;
		if (!oEditor._syncing && GRADIENT_KEYS.includes(sKey) && sKey.endsWith('_color'))
		{
			syncGradientPreview(oEditor, configWithDefaults({ ...oEditor._config, [sKey]: oEvent.target.value }));
		}
	});
	oEditor.shadowRoot.addEventListener('change', (oEvent) => handleEditorChange(oEditor, oEvent));
	oEditor.shadowRoot.querySelector('.add-level').addEventListener('click', () => addHumidityLevel(oEditor));
	oEditor.shadowRoot.querySelector('.reset-levels').addEventListener('click', () => oEditor._emit({ humidity_base_color: DEFAULTS.humidity_base_color, humidity_levels: cloneLevels(DEFAULT_LEVELS) }));
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     handleEditorChange
// Date:         2026-12-23
// Return Value: void
// Comments:     Validate changed controls and publish the resulting configuration.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function handleEditorChange(oEditor, oEvent)
{
	if (oEditor._syncing)
	{
		return;
	}
	const oInput = oEvent.target;
	if (!(oInput instanceof HTMLInputElement) && !(oInput instanceof HTMLSelectElement))
	{
		return;
	}
	if (oInput.dataset.level !== undefined)
	{
		const aLevels = configWithDefaults(oEditor._config).humidity_levels;
		const iIndex = Number(oInput.dataset.level);
		if (!aLevels[iIndex])
		{
			return;
		}
		if (oInput.dataset.part === 'from')
		{
			const dValue = number(oInput.value);
			if (dValue === null)
			{
				oInput.value = aLevels[iIndex].from;
				return;
			}
			aLevels[iIndex].from = clamp(dValue, 0, 100);
			oInput.value = aLevels[iIndex].from;
		}
		else
		{
			aLevels[iIndex].color = oInput.value;
		}
		oEditor._emit({ humidity_levels: aLevels });
		return;
	}
	const sKey = oInput.dataset.key;
	if (!sKey)
	{
		return;
	}
	let vValue = oInput.value;
	if (oInput.type === 'checkbox')
	{
		vValue = oInput.checked;
	}
	else if (Object.prototype.hasOwnProperty.call(APPEARANCE_NUMBERS, sKey))
	{
		const dValue = number(vValue);
		const [dMinimum, dMaximum] = APPEARANCE_NUMBERS[sKey];
		vValue = dValue === null ? configWithDefaults(oEditor._config)[sKey] : clamp(Math.round(dValue), dMinimum, dMaximum);
	}
	else if (GRADIENT_POINTS.some(sPoint => gradientPositionKey(sPoint) === sKey))
	{
		const dValue = number(vValue);
		const oCurrentConfig = configWithDefaults(oEditor._config);
		if (dValue === null)
		{
			oInput.value = oCurrentConfig[sKey];
			return;
		}
		vValue = clamp(Math.round(dValue * 10) / 10, Number(oInput.min), Number(oInput.max));
		// Store all normalized points when correcting a manually invalid YAML configuration.
		oEditor._emit({ ...Object.fromEntries(GRADIENT_POINTS.map(sPoint => [gradientPositionKey(sPoint), oCurrentConfig[gradientPositionKey(sPoint)]])), [sKey]: vValue });
		return;
	}
	else if (sKey === 'minimum_indoor_humidity')
	{
		const dValue = number(vValue);
		vValue = dValue === null ? configWithDefaults(oEditor._config)[sKey] : clamp(dValue, 0, 100);
	}
	else if (oInput.type === 'number')
	{
		const dValue = number(vValue);
		vValue = dValue === null ? 0 : Math.max(0, dValue);
	}
	else if (sKey.endsWith('_entity'))
	{
		vValue = vValue.trim();
	}
	else if (sKey === 'room_icon' || sKey === 'humidity_icon')
	{
		vValue = validIcon(vValue, DEFAULTS[sKey]);
	}
	oEditor._emit({ [sKey]: vValue });
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     addHumidityLevel
// Date:         2026-12-23
// Return Value: void
// Comments:     Add a non-conflicting humidity threshold using the existing defaults.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function addHumidityLevel(oEditor)
{
	const aLevels = configWithDefaults(oEditor._config).humidity_levels;
	const oUsedThresholds = new Set(aLevels.map(oLevel => oLevel.from));
	let dThreshold = aLevels.length ? Math.min(100, Math.max(...aLevels.map(oLevel => oLevel.from)) + 5) : 50;
	if (oUsedThresholds.has(dThreshold))
	{
		for (let iThreshold = 0; iThreshold <= 100; iThreshold++)
		{
			if (!oUsedThresholds.has(iThreshold))
			{
				dThreshold = iThreshold;
				break;
			}
		}
	}
	aLevels.push({ from: dThreshold, color: '#ff0000' });
	oEditor._emit({ humidity_levels: aLevels });
}
