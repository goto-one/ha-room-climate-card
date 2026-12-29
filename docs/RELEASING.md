# Releasing Room Climate Card

The existing runtime filename `klima-card.js` and HACS metadata must be preserved. Only release tested commits. Do not retag an existing public version.

1. Update `VERSION` in `src/constants.js`, version markers in README, `CHANGELOG.md` and `docs/RELEASE_NOTES.md`. Update version-specific tests if appropriate.
2. Run `python tools/build.py`, `python tools/build.py --check` and the tests in [CONTRIBUTING.md](../CONTRIBUTING.md).
3. Commit and push to `main`. Wait until **Tests** and **HACS Validation** pass on the intended commit. Test the build in HA (for example via a separate test environment).
4. Create and push a tag for that exact checked commit. Example for the current version:

   ```sh
   git push origin HEAD:refs/tags/v1.5.2
   ```

5. The tag starts **Tests**, **HACS Validation** and **Publish tagged HACS release**. The publishing workflow independently checks the tag, generated build, engine tests, translation regression tests and browser tests and attaches `klima-card.js` to a GitHub Release using `docs/RELEASE_NOTES.md`.
6. Confirm all tag workflows are green, the release is public and the JS asset is attached. Upgrade via HACS and verify a real dashboard, saved configuration and editor version.

Documentation-only updates do not need a new tag. For official catalog submission, verify the current HACS publishing instructions, ensure the repository is public with issues enabled, an appropriate license, screenshots and a green HACS action without ignores, and submit the catalog PR after a new successful release. Do not request reviewers manually. Until the catalog PR is merged, describe the card as installable via a custom HACS repository.
