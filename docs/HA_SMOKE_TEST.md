# Real Home Assistant smoke test for v1.5.3

This is a manual gate before publishing, not a claim that the test is completed. Automated Chromium tests only emulate HA state and UI pickers.

1. Back up the dashboard YAML, current Lovelace resource entries and your HACS custom-repository configuration.
2. Prefer a separate HA test instance. Otherwise create a new dashboard on your real instance.
3. Copy the candidate `ha-room-temp-humidity-card.js` to `/config/www/ha-room-temp-humidity-card-153-test.js`.
4. Add `/local/ha-room-temp-humidity-card-153-test.js?v=153` as a JavaScript module under Settings > Dashboards > Resources. The unique new tag can coexist with the old resource during this short test.
5. Create a card with real sensor IDs:

   ```yaml
   type: custom:ha-room-temp-humidity-card
   name: Release test
   language: auto
   temperature_entity: sensor.your_room_temperature
   humidity_entity: sensor.your_room_humidity
   ```

6. Verify real temperature/humidity readings, entity taps, icon/color/threshold changes, editor save/reopen, ventilation recommendation (with outdoor sensors) and light/dark themes.
7. Verify a known older dashboard: duplicate its YAML, change only its `type` and any `temperature_icon_color` field (rename to `room_icon_color`), and ensure values/settings remain intact.
8. Confirm the new script **does not register** `custom:klima-card`, `custom:room-climate-card` or `custom:goto-one-room-climate-card`. If the older resource is still loaded, it may register those tags independently; test this in a fresh browser context with only the new resource.
9. If the unrelated `hyperfelixations/room-climate-card` is installed, verify that both cards continue working with their own types.
10. Check no JavaScript console errors or duplicate resources. Remove the temporary test resource after verification. Do not remove your working HACS installation before successfully testing the new build.

## Production migration

- Rename the GitHub repository to `goto-one/ha-room-temp-humidity-card` and update the pending HACS catalog PR.
- Replace all of this project's dashboard type lines with `type: custom:ha-room-temp-humidity-card`. Do not modify the other project's `custom:room-climate-card` dashboards.
- With a HACS install under the new slug, use `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js`; for manual installs use `/local/ha-room-temp-humidity-card.js?v=1.5.3`.
- Remove the obsolete HACS/manual project resource after the new one is working. HACS may require the renamed custom repository to be removed and re-added under its new URL.

Record the HA version, installation route, test date, live readings, editor save/reopen, HACS resource path, and any issues before pushing the release tag.
