// Native HA entity and icon pickers when already loaded; standalone fallbacks otherwise.
// The fallback keeps the editor independent of private HA frontend imports.
class RoomClimateCardEditor extends HTMLElement
{

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     constructor
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Initialize editor controls, previews and event handlers.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	constructor()
	{
		super();
		this.attachShadow({ mode: 'open' });
		this.shadowRoot.innerHTML = EDITOR_TEMPLATE;
		this.shadowRoot.querySelector('[data-version]').textContent = `v${VERSION}`;
		this._staticTranslations = captureTranslations(this.shadowRoot);
		this._config = { type: DEFAULTS.type };
		this._pickers = new Map();
		this._iconPickers = new Map();
		this._lastLevelSignature = '';
		buildEntityPickers(this);
		buildIconPickers(this);
		bindEditorEvents(this);
		this._sync();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     setConfig
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Receive saved configuration while preserving legacy type identifiers.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	setConfig(oConfig)
	{
		this._config = { ...oConfig, type: configType(oConfig?.type) };
		this._sync();
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     hass
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Refresh HA picker state or relocalize when the language changes.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	set hass(oHass)
	{
		this._hass = oHass;
		for (const oPicker of [...this._pickers.values(), ...this._iconPickers.values()])
		{
			if (oPicker.native)
			{
				oPicker.element.hass = oHass;
			}
		}
		if (resolveLanguage(this._config, oHass) !== this._lang)
		{
			this._sync();
		}
		else
		{
			syncEntityOptions(this);
		}
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     _tr
	// Date:         2026-12-23
	// Return Value: string
	// Comments:     Translate a message in the current editor language.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_tr(sKey, oVariables)
	{
		return translate(this._lang || 'en', sKey, oVariables);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     _localize
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Refresh static translations, picker labels and preset names in place.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_localize(sLanguage)
	{
		if (this._lang === sLanguage)
		{
			return;
		}
		this._lang = sLanguage;
		for (const fnApply of this._staticTranslations)
		{
			fnApply(sLanguage);
		}
		for (const [sKey, oPicker] of [...this._pickers, ...this._iconPickers])
		{
			const oSlot = oPicker.element.closest('[data-picker],[data-icon-picker]');
			const sLabel = oSlot.dataset.label;
			if (oPicker.native)
			{
				oPicker.element.label = sLabel;
			}
			else
			{
				oPicker.element.parentElement.firstChild.nodeValue = sLabel;
			}
		}
		for (const oPicker of this._pickers.values())
		{
			if (!oPicker.native)
			{
				for (const oOption of oPicker.element.options)
				{
					if (oOption.value === '')
					{
						oOption.textContent = this._tr('Entität auswählen …');
					}
					else if (oOption.dataset.missing === 'true')
					{
						oOption.textContent = this._tr('{value} (nicht in der Liste)', { value: oOption.value });
					}
				}
			}
		}
		for (const oButton of this.shadowRoot.querySelectorAll('[data-presets] button'))
		{
			const sName = oButton.dataset.i18nName;
			if (sName)
			{
				oButton.lastChild.nodeValue = this._tr(sName);
			}
		}
		this._entitySignature = null;
		syncEntityOptions(this);
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     _emit
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Apply a configuration patch, remove reset keys and notify Home Assistant.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_emit(oPatch, aRemoveKeys = [])
	{
		this._config = { ...this._config, ...oPatch, type: configType(this._config.type) };
		for (const sKey of aRemoveKeys)
		{
			delete this._config[sKey];
		}
		this._sync();
		this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: { ...this._config } }, bubbles: true, composed: true }));
	}

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     _sync
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Synchronize editor controls and conditional panels with normalized configuration.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	_sync()
	{
		this._syncing = true;
		const oConfig = configWithDefaults(this._config);
		this._localize(resolveLanguage(this._config, this._hass));
		const oLanguageSelect = this.shadowRoot.querySelector('[data-key="language"]');
		const sSelectedLanguage = String(this._config.language ?? 'auto').trim().toLowerCase();
		oLanguageSelect.value = sSelectedLanguage && sSelectedLanguage !== 'auto' ? normalizeLanguage(sSelectedLanguage) : 'auto';
		for (const oInput of this.shadowRoot.querySelectorAll('input[data-key]'))
		{
			const sKey = oInput.dataset.key;
			const vValue = sKey === 'name' || VENT_TEXT_KEYS.includes(sKey) ? localizedValue(this._config, sKey, this._lang) : oConfig[sKey];
			if (oInput.type === 'checkbox')
			{
				oInput.checked = !!vValue;
			}
			else if (oInput.type === 'color')
			{
				const sHex = resolveHexColor(vValue, DEFAULTS[sKey]);
				if (oInput.value !== sHex)
				{
					oInput.value = sHex;
				}
			}
			else if (oInput.value !== String(vValue ?? ''))
			{
				oInput.value = String(vValue ?? '');
			}
		}
		for (const [sKey, oPicker] of this._pickers)
		{
			if (oPicker.native)
			{
				if (this._hass)
				{
					oPicker.element.hass = this._hass;
				}
				if (oPicker.element.value !== (oConfig[sKey] || ''))
				{
					oPicker.element.value = oConfig[sKey] || '';
				}
			}
			else
			{
				setSelectValue(this, oPicker.element, oConfig[sKey] || '');
			}
		}
		for (const [sKey, oPicker] of this._iconPickers)
		{
			if (oPicker.native)
			{
				if (this._hass)
				{
					oPicker.element.hass = this._hass;
				}
				if (oPicker.element.value !== oConfig[sKey])
				{
					oPicker.element.value = oConfig[sKey];
				}
			}
			const oIcon = this.shadowRoot.querySelector(`[data-preview-icon="${sKey}"]`);
			if (oIcon.getAttribute('icon') !== oConfig[sKey])
			{
				oIcon.setAttribute('icon', oConfig[sKey]);
			}
			oIcon.style.color = oConfig[`${sKey}_color`];
			for (const oButton of this.shadowRoot.querySelectorAll(`[data-presets="${sKey}"] button`))
			{
				oButton.setAttribute('aria-pressed', String(oButton.dataset.iconValue === oConfig[sKey]));
			}
		}
		this.shadowRoot.querySelector('.conditional').hidden = !oConfig.show_ventilation;
		renderHumidityLevels(this, oConfig.humidity_levels);
		this.shadowRoot.querySelector('[data-key="humidity_color_mode"]').value = oConfig.humidity_color_mode;
		for (const oPanel of this.shadowRoot.querySelectorAll('[data-humidity-mode]'))
		{
			oPanel.hidden = oPanel.dataset.humidityMode !== oConfig.humidity_color_mode;
		}
		syncGradientPreview(this, oConfig);
		syncAppearancePreview(this, oConfig);
		this._syncing = false;
	}
}
