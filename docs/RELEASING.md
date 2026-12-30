# Releasing Room Temp & Humidity Card

The sole production asset is `ha-room-temp-humidity-card.js`; no obsolete JavaScript asset, card element, editor or aliases may be published. Never retag an existing public version.

1. Rename the GitHub repository in Settings > General to `ha-room-temp-humidity-card`. Confirm the URL is `https://github.com/goto-one/ha-room-temp-humidity-card`. Check the repository default branch remains `main`.
2. In the pending `hacs/default` catalog PR, change the existing entry from `goto-one/ha-room-climate-card` to `goto-one/ha-room-temp-humidity-card`, leaving exactly one alphabetically sorted entry. Do not submit a duplicate repository.
3. Before releasing, back up your HA dashboard and complete the [real HA smoke test](HA_SMOKE_TEST.md), including the **type**, **JS resource filename**, visual editor, sensors, styling and both themes.
4. Build and verify with the commands in [CONTRIBUTING.md](../CONTRIBUTING.md). Commit and push to `main`. Confirm **Tests** and **HACS Validation** are green on the intended commit.
5. Tag that exact checked commit (example):

   ```sh
   git push origin HEAD:refs/tags/v1.5.3
   ```

6. The release workflow checks version, build, Node tests, translation tests and Chromium tests, and publishes **ha-room-temp-humidity-card.js**. Verify the actual GitHub Release asset.
7. In HACS, update or re-add the renamed custom repository if needed, use the new JS resource URL, update the dashboard YAML `type:` and hard-reload the browser. Confirm v1.5.3 in the visual editor.

Do not claim the manual HA smoke test has passed until it has actually been run.
