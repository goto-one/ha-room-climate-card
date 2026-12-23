'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fixture = require('./reference-v1.5.0.json');
// Identical deterministic validator to the archived v1.5.0 reference run.
// Real CSS color resolution is covered by the browser suite.
global.CSS = { supports: (_property, value) => typeof value === 'string' && /^(#[0-9a-f]{6}|#[0-9a-f]{3}|red|green|blue|transparent)$/i.test(value) };
const engine = require('../klima-card.js');
for (const item of fixture.cases)
{
	test(item.name, () =>
	{
		const args = structuredClone(item.args);
		if (item.normalizeConfig)
		{
			args[args.length - 1] = engine.configWithDefaults(args.at(-1));
		}
		assert.deepEqual(engine[item.fn](...args), item.expected);
	});
}
