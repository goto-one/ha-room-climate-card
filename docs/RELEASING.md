# Releasing Room Temp & Humidity Card

The sole HACS release asset is `ha-room-temp-humidity-card.js`. The card and editor use one unique namespace; do not restore obsolete aliases or publish a second JavaScript asset.

1. Update `src/constants.js` with the next version number, update `CHANGELOG.md`, `docs/RELEASE_NOTES.md`, and any versioned documentation links.
2. Rebuild and run the complete local checks described in [CONTRIBUTING.md](../CONTRIBUTING.md). Verify `python tools/check_release.py v<version>` passes. The README must remain concise and consistently English-first / German-second.
3. Commit all changes on `main` and **Push origin** using GitHub Desktop. Verify **Tests** and **HACS Validation** are green on that exact commit.
4. After the checks are green, publish a tag pointing to that commit, for example:

   ```bash
   git push origin HEAD:refs/tags/v1.5.4
   ```

5. The GitHub Actions workflow **Publish tagged HACS release** runs the build, translation, namespace, engine/reference and Chromium checks again. It creates the GitHub Release, using `docs/RELEASE_NOTES.md`, and attaches `ha-room-temp-humidity-card.js`.
6. Confirm the GitHub Release asset exists and refresh the custom HACS repository to check that the new release is available. If the HACS description remains stale, check the selected Git tag and HACS refresh state instead of attributing the result solely to browser cache.
7. Check the newly published v1.5.4 package in Home Assistant and confirm that the update loads from HACS. The unchanged card functionality was already verified in a real Home Assistant installation using HACS on 30 December 2026. A separate install of this new release artifact must be verified before claiming that specific install has been tested.

Do not rewrite or reuse an existing public version tag; each release must have a new version and tag.
