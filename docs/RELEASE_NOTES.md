# Room Temp & Humidity Card v1.5.3

Breaking change: a clean project namespace without runtime aliases.

- New GitHub repository: `goto-one/ha-room-temp-humidity-card`.
- New HACS display name: **Room Temp & Humidity Card**.
- New dashboard type: `custom:ha-room-temp-humidity-card`.
- New editor: `ha-room-temp-humidity-card-editor`.
- New JS release asset: `ha-room-temp-humidity-card.js`.
- Old types (`custom:klima-card`, `custom:room-climate-card`, `custom:goto-one-room-climate-card`) are **not** registered.
- The former `temperature_icon_color` fallback is removed; use `room_icon_color`.
- Temperature, relative humidity, ventilation calculation, visual appearance, configuration editor and all seven languages remain available.
- Extra tests ensure safe coexistence with `hyperfelixations/room-climate-card`.

**Migration:** Change `type:` in every dashboard using this project and replace the old JavaScript resource with the new file/path. Back up the dashboard configuration first. Do not change any dashboards belonging to the unrelated `hyperfelixations` card.

Before tagging, update the existing HACS PR to point to the renamed repository and run the [manual real Home Assistant smoke test](HA_SMOKE_TEST.md). Do not claim real HA verification until it is performed.
