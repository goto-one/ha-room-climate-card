# Tests

- `engine.test.cjs`: direct calculation, sensor and configuration checks.
- `reference.test.cjs`: immutable v1.5.0 numerical and localized reference values. Only the documented new `type` and the removed deprecated `temperature_icon_color` fallback differ.
- `fixtures/baseline-v1.5.0.js`: archived v1.5.0 code for **test comparison only**, never included in the HACS runtime build.
- `test_element_names.py`: guards the one-card/one-editor namespace, HACS asset filename, examples, documentation and absence of old aliases.
- `test_translations.py`: checks translation coverage, keys, editor labels and accessibility attributes.
- `browser_test.py`: real Chromium with simulated HA states, verifying functional results, all seven languages, card/editor integration, other HACS card coexistence in either resource loading order, and rendering equivalence to the v1.5.0 baseline.

Use the instructions in [CONTRIBUTING.md](../CONTRIBUTING.md). The optional `--artifacts` option writes preview screenshots to a temporary folder. Tests do not replace the required practical Home Assistant upgrade test.
