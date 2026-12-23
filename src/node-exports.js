// The production browser path registers custom elements below. Node tests use
// these internal functions without creating a DOM or exporting browser globals.
if (typeof document === 'undefined' && typeof module === 'object' && module.exports)
{
	module.exports = {
		VERSION, LANGUAGES, TRANSLATIONS, DEFAULTS, DEFAULT_LEVELS,
		configType, configWithDefaults, number, clamp, validIcon, hexColor,
		normalizeLanguage, resolveLanguage, translate, localizedValue,
		gradientStops, blendHex, gradientColor, humidityColor,
		stateFor, readTemperature, readHumidity, absoluteHumidity, getVentilation,
	};
	return;
}
