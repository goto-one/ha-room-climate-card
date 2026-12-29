# Room Climate Card – Changelog

## 1.5.2

- Validate actual source translation coverage across all seven languages, including direct calls, editor helper calls, static HTML text and accessibility attributes, localized defaults and icon presets.
- Reject missing, unused or duplicate translation keys, blank variants, placeholder mismatches, and unresolved dynamic translation calls at build time.
- Add isolated negative regression tests to CI and release validation and expand browser checks for both card aliases and both picker implementations in every supported language.
- Update bilingual installation, architecture, development and release documentation. Apply the localization quality checks learned from the Heating Curve Monitor Card HACS review.
- Preserve all 102 existing source messages, calculations, styles, templates, configuration keys, HACS metadata and the `klima-card.js` resource filename. The only runtime change is the displayed version.

## 1.5.1

- Separate source files for sensors, moisture calculation, color logic, rendering, editor and translations; consistent documented coding style.
- Reproducible standalone build, automated engine/reference/browser tests, HACS validation and tagged release workflow.
- Card name and version header in the visual editor.
- Updated bilingual configuration guide, examples and real light/dark screenshots.
- Preserve the existing card types, resource filename, seven languages, configuration keys, calculations and dashboard appearance.

## 1.5.0

- Seven embedded languages: German, English, French, Spanish, Italian, Dutch and Polish.
- Automatic Home Assistant language detection, regional locale support and English fallback.
- Per-card language selection in the visual editor (`language: auto` or a language code).
- Localized card-owned editor labels, hints, accessibility labels, status messages, tooltips and icon suggestions.
- Preserve explicit user-defined room names and ventilation texts; restore translated default ventilation texts with one button.
- No changes to sensor calculations, thresholds, styling or resource filename. Both existing card types remain supported.

## 1.4.2

- Renamed the project and card picker entry to Room Climate Card.
- New recommended YAML type: `custom:room-climate-card`.
- Existing `custom:klima-card` configurations remain supported, including visual editor changes.
- Kept `klima-card.js` and all existing configuration keys unchanged for resource and HACS update compatibility.
- Updated bilingual documentation, repository links and screenshot references.
- No changes to humidity calculations, ventilation thresholds or card appearance.

## 1.4.1

- Default smooth humidity color points changed to 60 / 70 / 80 percent.
- Start color remains constant up to the configured start point. Explicitly saved values are preserved.
- Corrected version identifier for distribution. No functional JavaScript changes in the GitHub preparation package.

## 1.4.0

- Smooth humidity color mode with three adjustable color points alongside fixed thresholds.

## 1.3.0

- Configurable indoor humidity threshold for ventilation advice (default: 60 percent).

## 1.2.0

- Background, opacity, border, corner radius and shadow settings.

## 1.1.0

- Configurable room and humidity icons and independent icon colors.

## 1.0.0

- Initial standalone card with visual editor, humidity bar and automatic moisture-based ventilation recommendation.
