//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     buildEntityPickers
// Date:         2026-12-23
// Return Value: void
// Comments:     Create native entity pickers or independent fallback selects.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function buildEntityPickers(oEditor)
{
	for (const oSlot of oEditor.shadowRoot.querySelectorAll('[data-picker]'))
	{
		const sKey = oSlot.dataset.picker;
		const sLabel = oSlot.dataset.label;
		if (customElements.get('ha-entity-picker'))
		{
			const oPicker = document.createElement('ha-entity-picker');
			oPicker.label = sLabel;
			oPicker.includeDomains = ['sensor', 'input_number'];
			oPicker.allowCustomEntity = true;
			oPicker.addEventListener('value-changed', (oEvent) =>
			{
				if (oEditor._syncing)
				{
					return;
				}
				const sEntityId = oEvent.detail?.value ?? '';
				if (typeof sEntityId === 'string' && sEntityId !== (oEditor._config[sKey] || ''))
				{
					oEditor._emit({ [sKey]: sEntityId });
				}
			});
			oSlot.append(oPicker);
			oEditor._pickers.set(sKey, { native: true, element: oPicker });
		}
		else
		{
			const oWrapper = document.createElement('label');
			oWrapper.textContent = sLabel;
			const oSelect = document.createElement('select');
			oSelect.dataset.key = sKey;
			const oEmptyOption = document.createElement('option');
			oEmptyOption.value = '';
			oEmptyOption.textContent = oEditor._tr('Entität auswählen …');
			oSelect.append(oEmptyOption);
			oWrapper.append(oSelect);
			oSlot.append(oWrapper);
			oEditor._pickers.set(sKey, { native: false, element: oSelect });
		}
	}
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     buildIconPickers
// Date:         2026-12-23
// Return Value: void
// Comments:     Create icon pickers, text fallbacks and suggested icon buttons.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function buildIconPickers(oEditor)
{
	for (const oSlot of oEditor.shadowRoot.querySelectorAll('[data-icon-picker]'))
	{
		const sKey = oSlot.dataset.iconPicker;
		const sLabel = oSlot.dataset.label;
		if (customElements.get('ha-icon-picker'))
		{
			const oPicker = document.createElement('ha-icon-picker');
			oPicker.label = sLabel;
			oPicker.addEventListener('value-changed', (oEvent) =>
			{
				if (oEditor._syncing)
				{
					return;
				}
				const sIcon = validIcon(oEvent.detail?.value, DEFAULTS[sKey]);
				if (sIcon !== configWithDefaults(oEditor._config)[sKey])
				{
					oEditor._emit({ [sKey]: sIcon });
				}
				else if (oPicker.value !== sIcon)
				{
					oPicker.value = sIcon;
				}
			});
			oSlot.append(oPicker);
			oEditor._iconPickers.set(sKey, { native: true, element: oPicker });
		}
		else
		{
			const oWrapper = document.createElement('label');
			oWrapper.textContent = sLabel;
			const oInput = document.createElement('input');
			oInput.type = 'text';
			oInput.dataset.key = sKey;
			oInput.placeholder = DEFAULTS[sKey];
			oInput.autocapitalize = 'none';
			oInput.spellcheck = false;
			oWrapper.append(oInput);
			oSlot.append(oWrapper);
			oEditor._iconPickers.set(sKey, { native: false, element: oInput });
		}
		const oPresets = oEditor.shadowRoot.querySelector(`[data-presets="${sKey}"]`);
		for (const [sIcon, sName] of ICON_PRESETS[sKey])
		{
			const oButton = document.createElement('button');
			oButton.type = 'button';
			oButton.dataset.iconValue = sIcon;
			oButton.title = sIcon;
			oButton.setAttribute('aria-pressed', 'false');
			const oSymbol = document.createElement('ha-icon');
			oSymbol.setAttribute('icon', sIcon);
			oButton.dataset.i18nName = sName;
			oButton.append(oSymbol, document.createTextNode(sName));
			oButton.addEventListener('click', () => oEditor._emit({ [sKey]: sIcon }));
			oPresets.append(oButton);
		}
	}
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     syncEntityOptions
// Date:         2026-12-23
// Return Value: void
// Comments:     Refresh fallback entity options only when their metadata changes.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function syncEntityOptions(oEditor)
{
	if (!oEditor._hass || !Array.from(oEditor._pickers.values()).some(oPicker => !oPicker.native))
	{
		return;
	}
	const aEntities = Object.entries(oEditor._hass.states || {}).filter(([sEntityId]) => sEntityId.startsWith('sensor.') || sEntityId.startsWith('input_number.'))
		.map(([sEntityId, oState]) => [sEntityId, String(oState.attributes?.friendly_name || sEntityId), oState.attributes?.device_class || '', oState.attributes?.unit_of_measurement || ''])
		.sort((aFirst, aSecond) => aFirst[1].localeCompare(aSecond[1], oEditor._lang || 'en'));
	const sSignature = JSON.stringify(aEntities);
	if (sSignature === oEditor._entitySignature)
	{
		return;
	}
	oEditor._entitySignature = sSignature;
	for (const [sKey, oPicker] of oEditor._pickers)
	{
		if (oPicker.native)
		{
			continue;
		}
		const sKind = sKey.includes('temperature') ? 'temperature' : 'humidity';
		const fnRank = (aEntity) => aEntity[2] === sKind || (sKind === 'temperature' && ['°C', '°F', 'K'].includes(aEntity[3])) || (sKind === 'humidity' && aEntity[3] === '%') ? 0 : 1;
		const aSorted = [...aEntities].sort((aFirst, aSecond) => fnRank(aFirst) - fnRank(aSecond));
		const oFragment = document.createDocumentFragment();
		const oEmptyOption = document.createElement('option');
		oEmptyOption.value = '';
		oEmptyOption.textContent = oEditor._tr('Entität auswählen …');
		oFragment.append(oEmptyOption);
		const oMatching = document.createElement('optgroup');
		oMatching.label = oEditor._tr('Passende Sensoren');
		const oOther = document.createElement('optgroup');
		oOther.label = oEditor._tr('Weitere Entitäten');
		for (const aItem of aSorted)
		{
			const [sEntityId, sName] = aItem;
			const oOption = document.createElement('option');
			oOption.value = sEntityId;
			oOption.textContent = `${sName} (${sEntityId})`;
			(fnRank(aItem) === 0 ? oMatching : oOther).append(oOption);
		}
		if (oMatching.children.length)
		{
			oFragment.append(oMatching);
		}
		if (oOther.children.length)
		{
			oFragment.append(oOther);
		}
		oPicker.element.replaceChildren(oFragment);
		setSelectValue(oEditor, oPicker.element, oEditor._config[sKey] || '');
	}
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     setSelectValue
// Date:         2026-12-23
// Return Value: void
// Comments:     Retain a selected entity even when it is missing from the current entity list.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function setSelectValue(oEditor, oSelect, sValue)
{
	if (sValue && !Array.from(oSelect.options).some(oOption => oOption.value === sValue))
	{
		const oOption = document.createElement('option');
		oOption.value = sValue;
		oOption.dataset.missing = 'true';
		oOption.textContent = oEditor._tr('{value} (nicht in der Liste)', { value: sValue });
		oSelect.append(oOption);
	}
	if (oSelect.value !== sValue)
	{
		oSelect.value = sValue;
	}
}
