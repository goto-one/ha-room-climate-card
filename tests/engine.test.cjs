'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
global.CSS = { supports: (_property, value) => typeof value === 'string' && /^(#[0-9a-f]{6}|red|transparent)$/i.test(value) };
const engine = require('../ha-room-temp-humidity-card.js');

test('Absolute humidity: 20 C and 50% is approximately 8.62 g/m3', () =>
{
	assert.ok(Math.abs(engine.absoluteHumidity(20, 50) - 8.62) < 0.02);
});
test('Zero relative humidity is valid, not missing', () => assert.equal(engine.absoluteHumidity(20, 0), 0));
test('Invalid input and unknown state are not numeric zero', () =>
{
	for (const value of [null, undefined, '', ' ', 'unavailable', 'unknown', true, NaN, Infinity]) assert.equal(engine.number(value), null);
	assert.equal(engine.number('0'), 0);
});
test('Fahrenheit and Kelvin sensors convert to Celsius, keep display unit', () =>
{
	for (const [state, unit] of [['68','°F'],['293.15','K']])
	{
		const result = engine.readTemperature({ states: { 'sensor.t': { state, attributes: { unit_of_measurement: unit } } } }, 'sensor.t');
		assert.ok(Math.abs(result.celsius - 20) < 1e-10);
		assert.equal(result.display, `${state} ${unit}`);
	}
});
test('Missing or non-relative humidity is invalid for moisture calculations', () =>
{
	assert.equal(engine.readHumidity({}, 'sensor.missing').percent, null);
	assert.equal(engine.readHumidity({ states: { 'sensor.h': { state:'50', attributes:{unit_of_measurement:'g/m³'} } } }, 'sensor.h').percent, null);
});
test('Ventilation threshold and minimum difference are strict at boundaries', () =>
{
	const config = engine.configWithDefaults({ minimum_indoor_humidity:60, minimum_difference:0.5 });
	assert.equal(engine.getVentilation(59.9,null,null,config),'no');
	assert.equal(engine.getVentilation(60,null,null,config),'unknown');
	assert.equal(engine.getVentilation(60,10,9.5,config),'no');
	assert.equal(engine.getVentilation(60,10,9.49,config),'yes');
});
test('Gradient clamps outside the stop range and interpolates RGB', () =>
{
	const config = engine.configWithDefaults({humidity_color_mode:'gradient',humidity_gradient_start:40,humidity_gradient_middle:60,humidity_gradient_end:80,humidity_gradient_start_color:'#000000',humidity_gradient_middle_color:'#ffffff',humidity_gradient_end_color:'#ff0000'});
	assert.equal(engine.gradientColor(0,config),'#000000');
	assert.equal(engine.gradientColor(50,config),'#808080');
	assert.equal(engine.gradientColor(60,config),'#ffffff');
	assert.equal(engine.gradientColor(100,config),'#ff0000');
});
test('Config normalization does not mutate user settings or defaults', () =>
{
	const original = {humidity_levels:[{from:70,color:'#ff0000'},{from:30,color:'#00ff00'}]};
	const before = structuredClone(original);
	const config = engine.configWithDefaults(original);
	engine.humidityColor(75,config);
	config.humidity_levels.push({from:90,color:'#ffffff'});
	assert.deepEqual(original,before);
	assert.equal(engine.configWithDefaults({}).humidity_levels.length,5);
});
test('Only the new unique card type is used; deprecated aliases are ignored', () =>
{
	assert.equal(engine.configType(), 'custom:ha-room-temp-humidity-card');
	assert.equal(engine.configType('custom:klima-card'), 'custom:ha-room-temp-humidity-card');
	assert.equal(engine.configType('custom:room-climate-card'), 'custom:ha-room-temp-humidity-card');
	assert.equal(engine.configWithDefaults({}).type, 'custom:ha-room-temp-humidity-card');
	assert.equal(engine.configWithDefaults({type:'custom:klima-card'}).type, 'custom:ha-room-temp-humidity-card');
	assert.equal(engine.configWithDefaults({room_icon_color:'#abcdef'}).room_icon_color, '#abcdef');
	assert.equal(engine.configWithDefaults({temperature_icon_color:'#123456'}).room_icon_color, '#ffa500');
});
test('Auto language uses HA locale; explicit texts remain intact', () =>
{
	assert.equal(engine.resolveLanguage({language:'auto'},{language:'fr-FR'}),'fr');
	assert.equal(engine.resolveLanguage({language:'xx'},{language:'de'}),'en');
	assert.equal(engine.localizedValue({ventilation_no_text:''},'ventilation_no_text','fr'),'');
	assert.equal(engine.LANGUAGES.length,7);
});
