# Contributing

Thank you for helping improve Room Climate Card. Before changing the card, please read the [architecture](docs/ARCHITECTURE.md) and [coding style](docs/CODING_STYLE.md). Report issues with the card version, Home Assistant version, browser, a minimal configuration (remove private entity names if needed) and screenshots when useful.

1. Fork and clone the repository. Create a branch for a focused change.
2. Edit the appropriate files under `src/`. Preserve the legacy resource filename and card type.
3. Run the build and tests below; update tests and documentation when behavior changes.
4. Commit sources and the generated asset together. Explain the behavior change and test results in your pull request.

```sh
python tools/build.py
python tools/build.py --check
node --check klima-card.js
node --test tests/engine.test.cjs tests/reference.test.cjs
python -m pip install playwright
python -m playwright install chromium
python tests/browser_test.py --baseline tests/fixtures/klima-card-v1.5.0.js
```

Node 24 and Python 3.12 are used in GitHub Actions. Playwright is a development/test dependency only. Run a real HA test before publishing a release. See [RELEASING.md](docs/RELEASING.md).
