'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fixture = require('./reference-v1.5.0.json');
// Identical deterministic validator to the archived v1.5.0 reference run.
// Real CSS color resolution is covered by the browser suite.
global.CSS = { supports: (_property, value) => typeof value === 'string' && /^(#[0-9a-f]{6}|#[0-9a-f]{3}|red|green|blue|transparent)$/i.test(value) };
const engine = require('../ha-room-temp-humidity-card.js');
for (const item of fixture.cases)
{
	test(item.name, () =>
	{
		const args = structuredClone(item.args);
		if (item.normalizeConfig)
		{
			args[args.length - 1] = engine.configWithDefaults(args.at(-1));
		}
		// The historical fixture is immutable; only type normalization and the
		// explicitly retired temperature_icon_color fallback differ in v1.5.3.
		const oActual = engine[item.fn](...args);
		let oExpected = item.expected;
		if (item.fn === 'configType')
		{
			oExpected = 'custom:ha-room-temp-humidity-card';
		}
		else if (item.fn === 'configWithDefaults')
		{
			oExpected = { ...item.expected, type: 'custom:ha-room-temp-humidity-card' };
			if (args[0]?.temperature_icon_color && args[0]?.room_icon_color === undefined)
			{
				oExpected.room_icon_color = '#ffa500';
			}
		}
		assert.deepEqual(oActual, oExpected);
	});
}
