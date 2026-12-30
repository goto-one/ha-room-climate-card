# Room Temp & Humidity Card v1.5.4

**Documentation cleanup and release consistency. No functional changes.**

- Publish a clean, English-first / German-second README with useful screenshots, installation steps and YAML examples.
- Show release-pinned screenshots correctly in both GitHub and HACS Markdown.
- Document the confirmed real Home Assistant / HACS functionality test for the unchanged implementation included in v1.5.4.
- Update automated documentation checks to match the current README, without requiring obsolete maintainer instructions.
- Retain the single `custom:ha-room-temp-humidity-card` type, visual editor, JS asset name, all seven languages, sensor calculations, and card styling.

**For users:** Your existing `type: custom:ha-room-temp-humidity-card` configuration remains unchanged. If your dashboard still uses an obsolete type from this project, update the `type` line. The card needs no additional helper entities.
