// Backward-compatible aliases. Separate constructors are required by the Custom Elements registry.
class LegacyKlimaCard extends RoomClimateCard
{

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     getStubConfig
	// Date:         2026-12-23
	// Return Value: Object
	// Comments:     Create a legacy-compatible stub when the old card type is requested.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	static getStubConfig()
	{
		return { ...super.getStubConfig(), type: `custom:${LEGACY_CARD_TYPE}` };
	}
}

class LegacyKlimaCardEditor extends RoomClimateCardEditor
{

	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	// Function:     constructor
	// Date:         2026-12-23
	// Return Value: void
	// Comments:     Retain the old editor configuration type for existing dashboards.
	//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
	constructor()
	{
		super();
		this._config.type = `custom:${LEGACY_CARD_TYPE}`;
	}
}

if (!customElements.get(EDITOR_TYPE))
{
	customElements.define(EDITOR_TYPE, RoomClimateCardEditor);
}

if (!customElements.get(CARD_TYPE))
{
	customElements.define(CARD_TYPE, RoomClimateCard);
}

if (!customElements.get(LEGACY_EDITOR_TYPE))
{
	customElements.define(LEGACY_EDITOR_TYPE, LegacyKlimaCardEditor);
}

if (!customElements.get(LEGACY_CARD_TYPE))
{
	customElements.define(LEGACY_CARD_TYPE, LegacyKlimaCard);
}

window.customCards = window.customCards || [];

if (!window.customCards.some(oCard => oCard.type === CARD_TYPE))
{
	window.customCards.push({ type: CARD_TYPE, name: 'Room Climate Card', description: 'Room temperature, humidity and moisture-based ventilation advice without template helpers.', preview: true });
}

console.info(`%c ROOM CLIMATE CARD %c ${VERSION} `, 'background:#006400;color:white;font-weight:bold;', 'background:#444;color:white;');
