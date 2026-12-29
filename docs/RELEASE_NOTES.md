# Room Climate Card v1.5.2

A maintenance and localization quality release, without new features or changes to the moisture calculations and dashboard appearance.

- Source-level localization checks for all 102 messages in seven languages: JavaScript calls, HTML editor text and attributes, localized defaults and icon presets.
- Build validation rejects missing, unused or duplicate keys, blank variants, placeholder mismatches and unresolved dynamic key expressions outside the validated forwarding paths.
- Negative localization regression tests run in both CI and the tagged release workflow.
- Expanded Chromium checks for the modern and legacy cards and their editors, covering all seven languages with simulated native and fallback pickers.
- Bilingual HACS installation guidance, updated coding style and development documentation.

This applies the translation-coverage lesson from Frenck's review of the related Heating Curve Monitor Card.

**Compatibility:** existing `custom:room-climate-card` and `custom:klima-card` dashboards remain supported. All translations, calculations, configuration keys, styles and templates are unchanged. The resource/release filename is still `klima-card.js`; no migration or new sensor is required.
