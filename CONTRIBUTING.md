# Contributing

Thank you for helping improve Room Temp & Humidity Card. Before changing the card, please read the [architecture](docs/ARCHITECTURE.md) and [coding style](docs/CODING_STYLE.md). Report issues with the card version, Home Assistant version, browser, a minimal configuration (remove private entity names if needed) and screenshots when useful.

1. Fork and clone the repository. Create a branch for a focused change.
2. Edit the appropriate files under `src/`. Use only the canonical card type and resource filename; do not add aliases.
3. Run the build and tests below; update tests and documentation when behavior changes.
4. Commit sources and the generated asset together. Explain the behavior change and test results in your pull request.

```sh
python tools/build.py
python tools/build.py --check
python tests/test_translations.py
python tests/test_element_names.py
node --check ha-room-temp-humidity-card.js
node --test tests/engine.test.cjs tests/reference.test.cjs
python -m pip install playwright
python -m playwright install chromium
python tests/browser_test.py --baseline tests/fixtures/baseline-v1.5.0.js
```

Node 24 and Python 3.12 are used in GitHub Actions. Playwright is a development/test dependency only. Run a real HA test before publishing a release. See [RELEASING.md](docs/RELEASING.md).

## Localization changes

Every source message must be present in `src/translations.json`. Use literal translation keys in `translate`, `fnTranslate` and `_tr` calls, or an explicitly validated finite registry for dynamic keys. The build collects editor HTML text and the `data-label`, `placeholder`, `aria-label` and `title` attributes, localized defaults and icon presets. The German message is the key; translations follow the fixed language order in `src/constants.js`. Preserve named placeholders and do not add untracked dynamic translator aliases. If a new forwarding path is needed, update the validator and add a negative test. Do not remove historical reference fixtures to bypass a regression.
