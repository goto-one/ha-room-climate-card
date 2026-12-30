// Register only the unique card and editor tags. Never claim another card's tag.
if (!customElements.get(EDITOR_TYPE))
{
	customElements.define(EDITOR_TYPE, RoomTempHumidityCardEditor);
}

if (!customElements.get(CARD_TYPE))
{
	customElements.define(CARD_TYPE, RoomTempHumidityCard);
}

window.customCards = window.customCards || [];

if (!window.customCards.some(oCard => oCard.type === CARD_TYPE))
{
	window.customCards.push({ type: CARD_TYPE, name: 'Room Temp & Humidity Card', description: 'Room temperature, humidity and moisture-based ventilation advice without template helpers.', preview: true });
}

console.info(`%c ROOM TEMP & HUMIDITY CARD %c ${VERSION} `, 'background:#006400;color:white;font-weight:bold;', 'background:#444;color:white;');
