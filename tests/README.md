# Tests

- `engine.test.cjs`: ten targeted checks for calculation, invalid inputs, units, thresholds and configuration.
- `reference.test.cjs`: 1,080 captured cases from the original v1.5.0 distribution, covering translations, configuration, colors, sensors and moisture calculations. The fixture records the original asset SHA-256. Do not regenerate these expected values from the new code to hide regressions.
- `fixtures/klima-card-v1.5.0.js`: original immutable browser reference, never part of the production build.
- `test_translations.py`: isolated positive/negative source coverage tests, including keys missing from all languages, editor HTML labels and accessibility attributes, icon presets, defaults, placeholders and unresolved dynamic expressions.
- `browser_test.py`: real Chromium with simulated HA states and stubbed HA pickers. Run with `--baseline tests/fixtures/klima-card-v1.5.0.js` for the full rendering and editor comparison, including screenshots. The editor version header is deliberately not included in the old-control equality comparison. All seven languages, both card/editor aliases and both simulated picker implementations are also checked for static editor text, dynamic labels, default messages and preserved configuration.

See [CONTRIBUTING.md](../CONTRIBUTING.md) for commands. Set `CHROMIUM_EXECUTABLE` if you need to use a locally installed Chromium instead of the Playwright browser. `--artifacts` can save illustrative screenshots to a temporary directory. These tests are not a replacement for a real Home Assistant installation test.
