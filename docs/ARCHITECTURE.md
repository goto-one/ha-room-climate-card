# Architecture

Room Climate Card is a standalone Home Assistant frontend custom element. The generated `klima-card.js` is the only runtime file; it contains the styles, HTML and translations, without runtime imports or external services. The build uses Python's standard library to assemble a deterministic private JavaScript scope. Source fragments share that scope intentionally so HACS can distribute a single file and older resource URLs remain valid.

## Source map

| Source | Responsibility |
| --- | --- |
| `src/constants.js` | Version, configuration defaults, registered types and supported languages |
| `src/core.js` | Common validation and numeric utilities |
| `src/config.js` | Configuration normalization and legacy keys |
| `src/sensors.js` | HA state lookup, temperature unit conversion, relative humidity validation |
| `src/ventilation.js` | Absolute humidity and moisture advice |
| `src/colors.js` | Fixed thresholds, gradient stops and interpolation |
| `src/appearance.js` | Background, border, opacity, radius and shadow |
| `src/i18n.js`, `src/translations.json` | Language resolution, translations and explicit text overrides |
| `src/card.js` | Card lifecycle, state-driven updates and entity detail events |
| `src/editor.js` | Visual editor lifecycle, config changes and localized labels |
| `src/editor-pickers.js` | Native HA pickers and fallback controls |
| `src/editor-previews.js` | Live gradient, appearance and icon previews |
| `src/editor-events.js` | Editor input, reset and event handling |
| `src/templates/`, `src/styles/` | Card and editor markup and CSS |
| `src/register.js` | Modern and legacy custom element registration |
| `src/node-exports.js` | Pure-function exports for Node tests only |
| `tools/translation_keys.py` | Build-time validation of actual translation call sites, template text and finite message registries |

## Data flow

`setConfig()` normalizes a copy of the user's config. The `hass` setter receives Home Assistant state updates, reads the relevant configured entities and updates the existing card DOM. Temperature and humidity detail buttons dispatch native HA events. The editor emits `config-changed` when a setting is committed. It does not write sensor values or call HA services. Templates and styles are generated into the distribution file by `tools/build.py`; no other runtime resources are required.

## Moisture calculation

The existing Magnus approximation is preserved. For Celsius temperature T and relative humidity RH in percent:

```
e_sat = 6.112 * exp(17.62 * T / (243.12 + T))
absolute_humidity = 216.7 * e_sat * (RH / 100) / (273.15 + T)
```

Result: g/m³. Invalid inputs (nonfinite, temperature outside -80 to +80 °C, RH outside 0–100%) return null. Celsius, Fahrenheit and Kelvin are converted for calculation; display units stay unchanged. `getVentilation` first checks the indoor RH threshold, then compares the two absolute humidity values with a strict `>` comparison against `minimum_difference`. Below the threshold the result is `no`, even if outdoor data is missing. At or above the threshold, missing required data yields `unknown`. Humidity coloring is independent of this decision. The absolute humidity comparison is a simplified moisture assessment, not a full psychrometric or air-quality model.

## Compatibility and regression testing

Keep `klima-card.js`, `custom:room-climate-card`, `custom:klima-card`, their editors, all persisted keys and the legacy `temperature_icon_color` fallback. New picker entries use the modern type. Keep a single installed resource. The v1.5.0 distribution is retained only in `tests/fixtures/` for the rendering comparison; it is excluded from the build. Numerical, translation and configuration results captured from that baseline are stored in `tests/reference-v1.5.0.json`. A browser fixture compares the rendered card and editor properties using simulated HA states, and compares light/dark card screenshots in the same browser. Only the editor version header is a planned UI change. Real HA testing remains necessary because the local fixture stubs HA controls.

## Translation coverage

The build checks source keys independently of the catalog, rather than only comparing the existing language columns. It uses a small dependency-free lexical scanner for the existing JavaScript conventions, and Python's HTML parser for editor text and accessibility attributes. It reads localized defaults and icon presets directly from the source constants. Exact known forwarding expressions are accepted for these validated sources; unrecognized computed keys and translator aliases fail the build. Product branding, language endonyms and numeric examples are intentionally invariant. The globally registered card-picker description is intentionally English (it is not part of the per-card editor). The static card template has only numeric/missing-data placeholders; new text there must use the runtime localization path.

The German key and six non-German variants are validated for full coverage, uniqueness, non-empty values and matching placeholder counts. The scanner is not a general JavaScript parser or a linguistic quality checker. Changes to the translation architecture must extend the validator and tests rather than bypass it. Native Home Assistant dialogs and user-supplied names are not translated by the card.
