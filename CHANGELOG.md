# Room Climate Card – Changelog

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
