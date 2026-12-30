//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     moreInfo
// Date:         2026-12-23
// Return Value: void
// Comments:     Request the native Home Assistant entity details dialog.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function moreInfo(oHost, sEntityId)
{
	if (!sEntityId)
	{
		return;
	}
	oHost.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: sEntityId }, bubbles: true, composed: true }));
}

class RoomTempHumidityCard extends HTMLElement
{

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     constructor
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Create the stable shadow DOM and bind the entity detail buttons.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	constructor()
	{
		super();
		this.attachShadow({ mode: 'open' });
		this.shadowRoot.innerHTML = CARD_TEMPLATE;
		this._els = Object.fromEntries(['top', 'name', 'temperature', 'humidity-button', 'bar', 'fill', 'bar-right', 'vent', 'absolute'].map(sClassName => [sClassName, this.shadowRoot.querySelector('.' + sClassName)]));
		this._els.roomIcon = this.shadowRoot.querySelector('.top ha-icon');
		this._els.humidityIcon = this.shadowRoot.querySelector('.bar-left ha-icon');
		this._els.top.addEventListener('click', () => moreInfo(this, this._config?.temperature_entity));
		this._els['humidity-button'].addEventListener('click', () => moreInfo(this, this._config?.humidity_entity));
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     getConfigElement
	// Date:         2026-12-23
	// Return Value: HTMLElement
	// Comments:     Return the visual configuration editor.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	static getConfigElement()
	{
		return document.createElement(EDITOR_TYPE);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     getStubConfig
	// Date:         2026-12-23
	// Return Value: Object
	// Comments:     Supply defaults for a newly added dashboard card.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	static getStubConfig()
	{
		return { type: `custom:${CARD_TYPE}`, language: 'auto', temperature_entity: '', humidity_entity: '', outdoor_temperature_entity: '', outdoor_humidity_entity: '', humidity_color_mode: 'gradient' };
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     setConfig
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Store the user configuration, normalize values and refresh the view.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	setConfig(oConfig)
	{
		if (!oConfig || typeof oConfig !== 'object')
		{
			throw new Error('Room Temp & Humidity Card: ' + translate(resolveLanguage(null, this._hass), 'Ungültige Konfiguration'));
		}
		this._rawConfig = { ...oConfig };
		this._config = configWithDefaults(oConfig);
		this._update();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     hass
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Receive Home Assistant state updates and refresh existing DOM nodes.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	set hass(oHass)
	{
		this._hass = oHass;
		this._update();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     getCardSize
	// Date:         2026-12-23
	// Return Value: number
	// Comments:     Report the estimated vertical size to the dashboard.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	getCardSize()
	{
		return this._config?.show_ventilation && this._config?.show_absolute_humidity ? 3 : 2;
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     getGridOptions
	// Date:         2026-12-23
	// Return Value: Object
	// Comments:     Report the grid dimensions for the sections dashboard.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	getGridOptions()
	{
		const iRows = this._config?.show_ventilation && this._config?.show_absolute_humidity ? 3 : 2;
		return { columns: 6, min_columns: 3, rows: iRows, min_rows: iRows };
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     _update
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Update icons, temperature, humidity, ventilation status and explanatory tooltip.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_update()
	{
		if (!this._config)
		{
			return;
		}
		const oConfig = this._config;
		const oElements = this._els;
		const sLanguage = resolveLanguage(oConfig, this._hass);
		const fnTranslate = (sKey, oVariables) => translate(sLanguage, sKey, oVariables);
		const sRoomName = localizedValue(this._rawConfig, 'name', sLanguage);
		applyAppearance(this, oConfig);
		this.style.setProperty('--klima-text', validColor(oConfig.text_color, DEFAULTS.text_color));
		this.style.setProperty('--klima-temp', oConfig.room_icon_color);
		this.style.setProperty('--klima-hum', oConfig.humidity_icon_color);
		if (oElements.roomIcon.getAttribute('icon') !== oConfig.room_icon)
		{
			oElements.roomIcon.setAttribute('icon', oConfig.room_icon);
		}
		if (oElements.humidityIcon.getAttribute('icon') !== oConfig.humidity_icon)
		{
			oElements.humidityIcon.setAttribute('icon', oConfig.humidity_icon);
		}
		const oIndoorTemperature = readTemperature(this._hass, oConfig.temperature_entity);
		const oIndoorHumidity = readHumidity(this._hass, oConfig.humidity_entity);
		oElements.name.textContent = sRoomName;
		oElements.name.title = sRoomName;
		oElements.temperature.textContent = oIndoorTemperature.display;
		oElements.top.disabled = !oConfig.temperature_entity;
		oElements.top.setAttribute('aria-label', `${sRoomName || fnTranslate('Klima')}: ${fnTranslate('Temperatur')} ${oIndoorTemperature.display}`);
		oElements['humidity-button'].disabled = !oConfig.humidity_entity;
		oElements['humidity-button'].setAttribute('aria-label', `${fnTranslate('Luftfeuchtigkeit')} ${oIndoorHumidity.display}`);
		oElements['bar-right'].textContent = oIndoorHumidity.display;
		oElements.fill.style.width = `${oIndoorHumidity.percent === null ? 0 : clamp(oIndoorHumidity.percent, 0, 100)}%`;
		oElements.fill.style.backgroundColor = humidityColor(oIndoorHumidity.percent, oConfig);
		oElements.vent.hidden = !oConfig.show_ventilation;
		oElements.absolute.hidden = !oConfig.show_ventilation || !oConfig.show_absolute_humidity;
		if (!oConfig.show_ventilation)
		{
			return;
		}
		const oOutdoorTemperature = readTemperature(this._hass, oConfig.outdoor_temperature_entity);
		const oOutdoorHumidity = readHumidity(this._hass, oConfig.outdoor_humidity_entity);
		const dIndoorAbsoluteHumidity = absoluteHumidity(oIndoorTemperature.celsius, oIndoorHumidity.percent);
		const dOutdoorAbsoluteHumidity = absoluteHumidity(oOutdoorTemperature.celsius, oOutdoorHumidity.percent);
		const sStatus = getVentilation(oIndoorHumidity.percent, dIndoorAbsoluteHumidity, dOutdoorAbsoluteHumidity, oConfig);
		const sStatusText = localizedValue(this._rawConfig, `ventilation_${sStatus}_text`, sLanguage);
		if (oElements.vent.textContent !== sStatusText)
		{
			oElements.vent.textContent = sStatusText;
		}
		oElements.vent.style.color = validColor(oConfig[`ventilation_${sStatus}_color`], DEFAULTS[`ventilation_${sStatus}_color`]);
		const fnFormatHumidity = (dHumidity) => dHumidity === null ? '–' : dHumidity.toFixed(1);
		oElements.absolute.textContent = fnTranslate('Innen {indoor} · Außen {outdoor} g/m³', { indoor: fnFormatHumidity(dIndoorAbsoluteHumidity), outdoor: fnFormatHumidity(dOutdoorAbsoluteHumidity) });
		oElements.vent.title = oIndoorHumidity.percent !== null && oIndoorHumidity.percent < oConfig.minimum_indoor_humidity
			? fnTranslate('Raumluftfeuchtigkeit {rh} % liegt unter dem Schwellwert von {threshold} %. Keine feuchtebedingte Lüftungsempfehlung.', { rh: oIndoorHumidity.percent, threshold: oConfig.minimum_indoor_humidity })
			: dIndoorAbsoluteHumidity === null || dOutdoorAbsoluteHumidity === null
				? fnTranslate('Lüftungsempfehlung: Sensor fehlt, ist nicht verfügbar oder hat eine ungeeignete Einheit.')
				: fnTranslate('Raumluftfeuchtigkeit: {rh} %. Schwellwert: {threshold} %. Absolute Feuchte: innen {indoor} g/m³, außen {outdoor} g/m³. Differenz: {difference} g/m³. Mindestdifferenz: {minimum} g/m³.', { rh: oIndoorHumidity.percent, threshold: oConfig.minimum_indoor_humidity, indoor: fnFormatHumidity(dIndoorAbsoluteHumidity), outdoor: fnFormatHumidity(dOutdoorAbsoluteHumidity), difference: fnFormatHumidity(dIndoorAbsoluteHumidity - dOutdoorAbsoluteHumidity), minimum: oConfig.minimum_difference });
	}
}
