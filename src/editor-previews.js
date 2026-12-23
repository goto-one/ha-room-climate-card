//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     syncGradientPreview
// Date:         2026-12-23
// Return Value: void
// Comments:     Update gradient limits, color scale and the humidity preview.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function syncGradientPreview(oEditor, oConfig)
{
	const aStops = gradientStops(oConfig);
	const fnSelect = sKey => oEditor.shadowRoot.querySelector(`[data-key="${sKey}"]`);
	for (let iPoint = 0; iPoint < GRADIENT_POINTS.length; iPoint++)
	{
		const oInput = fnSelect(gradientPositionKey(GRADIENT_POINTS[iPoint]));
		oInput.min = iPoint === 0 ? '0' : String(Math.round((aStops[iPoint - 1].from + 0.1) * 10) / 10);
		oInput.max = iPoint === 2 ? '100' : String(Math.round((aStops[iPoint + 1].from - 0.1) * 10) / 10);
	}
	const [oStart, oMiddle, oEnd] = aStops;
	oEditor.shadowRoot.querySelector('.gradient-scale').style.background = `linear-gradient(to right, ${oStart.color} 0%, ${oStart.color} ${oStart.from}%, ${oMiddle.color} ${oMiddle.from}%, ${oEnd.color} ${oEnd.from}%, ${oEnd.color} 100%)`;
	const dHumidity = Number(oEditor.shadowRoot.querySelector('.gradient-test').value);
	const oFill = oEditor.shadowRoot.querySelector('.gradient-preview-fill');
	oFill.style.width = `${dHumidity}%`;
	oFill.style.backgroundColor = gradientColor(dHumidity, oConfig);
	oEditor.shadowRoot.querySelector('.gradient-preview-value').textContent = `${dHumidity.toFixed(1)} %`;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     syncAppearancePreview
// Date:         2026-12-23
// Return Value: void
// Comments:     Update appearance preview and opacity labels.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function syncAppearancePreview(oEditor, oConfig)
{
	const oSample = oEditor.shadowRoot.querySelector('.appearance-sample');
	applyAppearance(oSample, oConfig);
	oSample.style.setProperty('--klima-text', validColor(oConfig.text_color, DEFAULTS.text_color));
	for (const oOutput of oEditor.shadowRoot.querySelectorAll('[data-opacity]'))
	{
		oOutput.textContent = `${oConfig[oOutput.dataset.opacity]} %`;
	}
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     resolveHexColor
// Date:         2026-12-23
// Return Value: string
// Comments:     Resolve a valid CSS color to six-digit RGB for a color input.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function resolveHexColor(sColor, sFallback = '#006400')
{
	// HTML color inputs need six-digit hex. Resolve named or rgb colors if necessary.
	if (/^#[0-9a-f]{6}$/i.test(sColor || ''))
	{
		return sColor.toLowerCase();
	}
	if (typeof sColor !== 'string' || !CSS.supports('color', sColor))
	{
		return sFallback;
	}
	const oContext = document.createElement('canvas').getContext('2d');
	if (!oContext)
	{
		return sFallback;
	}
	oContext.fillStyle = sFallback;
	oContext.fillStyle = sColor;
	return /^#[0-9a-f]{6}$/i.test(oContext.fillStyle) ? oContext.fillStyle : sFallback;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     renderHumidityLevels
// Date:         2026-12-23
// Return Value: void
// Comments:     Render editable fixed thresholds only when language or values change.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function renderHumidityLevels(oEditor, aLevels)
{
	const sSignature = JSON.stringify([oEditor._lang, aLevels]);
	if (sSignature === oEditor._lastLevelSignature)
	{
		return;
	}
	oEditor._lastLevelSignature = sSignature;
	const oList = oEditor.shadowRoot.querySelector('.level-list');
	oList.replaceChildren();
	aLevels.forEach((oLevel, iIndex) =>
	{
		const oRow = document.createElement('div');
		oRow.className = 'level';
		const oThresholdInput = document.createElement('input');
		oThresholdInput.type = 'number';
		oThresholdInput.min = '0';
		oThresholdInput.max = '100';
		oThresholdInput.step = '0.1';
		oThresholdInput.value = oLevel.from;
		oThresholdInput.dataset.level = String(iIndex);
		oThresholdInput.dataset.part = 'from';
		oThresholdInput.setAttribute('aria-label', oEditor._tr('Stufe {n}: ab Prozent', { n: iIndex + 1 }));
		const oColorInput = document.createElement('input');
		oColorInput.type = 'color';
		oColorInput.value = resolveHexColor(oLevel.color);
		oColorInput.dataset.level = String(iIndex);
		oColorInput.dataset.part = 'color';
		oColorInput.setAttribute('aria-label', oEditor._tr('Stufe {n}: Farbe', { n: iIndex + 1 }));
		const oRemoveButton = document.createElement('button');
		oRemoveButton.className = 'remove';
		oRemoveButton.type = 'button';
		oRemoveButton.textContent = '×';
		oRemoveButton.setAttribute('aria-label', oEditor._tr('Stufe {n} entfernen', { n: iIndex + 1 }));
		oRemoveButton.addEventListener('click', () =>
		{
			const aNextLevels = configWithDefaults(oEditor._config).humidity_levels;
			aNextLevels.splice(iIndex, 1);
			oEditor._emit({ humidity_levels: aNextLevels });
		});
		oRow.append(oThresholdInput, oColorInput, oRemoveButton);
		oList.append(oRow);
	});
}
