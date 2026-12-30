# Real Home Assistant test checklist

Use this checklist for a release candidate or a new HACS update on a real Home Assistant instance. Automated browser tests simulate Home Assistant states; they do not replace a real installation test.

1. Back up your dashboard configuration and any manually configured JavaScript resources.
2. Install or update **Room Temp & Humidity Card** through HACS using `https://github.com/goto-one/ha-room-temp-humidity-card` if it is not yet listed in the official catalog. Do not load multiple versions of the same JavaScript resource simultaneously.
3. Reload the dashboard and verify that `type: custom:ha-room-temp-humidity-card` loads without errors.
4. Check live indoor temperature and humidity, configured threshold and humidity color, room icon, sensor detail tap actions, and the optional absolute humidity display.
5. With valid outdoor readings, check ventilation advice and how it responds to changed measurements; check unknown readings too.
6. Open the visual editor, change a harmless display option, save, reopen, and confirm the setting persists. Check both light and dark Home Assistant themes if available.
7. Inspect browser console errors if something fails. Record the Home Assistant version, card version, test date, installation method, and any issues.

**Recorded result:** On **30 December 2026**, the author confirmed successful HACS installation and functionality on a real Home Assistant instance. The implementation in **v1.5.4** preserves this tested behavior; no feature or configuration logic was changed for this release. The exact new release package can be checked after publication using the steps above.

## Older installations

For dashboards configured with older element names, the supported type is `type: custom:ha-room-temp-humidity-card`. The older element names are not registered. If manually installed, use `/local/ha-room-temp-humidity-card.js`; the HACS-managed resource is `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js`. Avoid loading two project versions simultaneously.
