# Coding style

Use the same readable style as the other cards in this project family. Code is written for maintainers, not to minimize source lines.

- JavaScript, CSS and HTML use tabs (four-column display), UTF-8 and LF. JSON and YAML use two spaces; Python uses four spaces.
- Use descriptive names and consistent type-oriented prefixes where useful: `sEntityId`, `dTemperature`, `iIndex`, `bEnabled`, `aLevels`, `oConfig`, `fnCallback`. Constants use uppercase names. Home Assistant configuration keys and custom element contracts remain unchanged.
- Use braces for control flow and avoid multi-action one-liners. Prefer early returns for invalid data. Use `const` unless reassignment is needed.
- Write English comments that explain purpose, units, invariants and reasons, rather than restating the syntax.
- Include structured function headers with Function, Date, Return Value and Comments. Preserve the existing style for public and private functions. Update comments when behavior changes.
- Keep calculations, sensor access, configuration, view rendering, editor behavior and translations separate. Put styles and markup into the corresponding source folders. Use the existing build order when adding a module.
- Do not hand-edit `ha-room-temp-humidity-card.js`; generate it with `python tools/build.py`. Commit the generated asset with its sources and use the exact filename declared in `hacs.json`.
- Keep translatable UI messages explicit: literal keys in translation calls, editor template text and attributes, or validated finite registries. Reject missing or unused keys and keep named placeholders intact. The small build-time lexical checker follows these conventions; add a regression test when extending a dynamic forwarding path.
- Preserve user configuration, translated defaults and explicit overrides. Do not silently add network calls, required entities, or runtime dependencies.

Example:

```javascript
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     isAboveThreshold
// Date:         2026-12-23
// Return Value: boolean
// Comments:     Evaluate a relative humidity threshold in percent.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function isAboveThreshold(dHumidity, dThreshold)
{
	return dHumidity >= dThreshold;
}
```

The example illustrates style only; the actual ventilation rules are in `src/ventilation.js`.
