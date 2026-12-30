# Configuration reference / Konfigurationsreferenz

[English visual guide](visual-configuration.md) · [Deutsche Einrichtungsanleitung](visual-configuration.de.md) · [Examples](../examples/README.md)

All options are editable in the visual editor. The table describes the persisted YAML keys, including defaults; entity IDs and color strings should be replaced as needed. Quoted colors are recommended in YAML because `#` starts a comment. Temperature input sensors support °C, °F and K; the moisture calculation uses Celsius internally. Relative humidity must be a percentage. Absolute humidity and its minimum difference are in g/m³.

Alle Optionen lassen sich im Editor einstellen. In YAML Farben mit `#` in Anführungszeichen setzen. Die Feuchteberechnung verwendet intern °C; absolute Feuchte und Mindestdifferenz werden in g/m³ angegeben.

**Migration / Umstieg:** All previously used type names for this project must be updated to `type: custom:ha-room-temp-humidity-card`. Old aliases are not registered. If migrating a manual installation, also update the JavaScript resource filename and path; see the [HA checklist](HA_SMOKE_TEST.md). / Alle bisherigen Kartentypen dieses Projekts und die JS-Ressource müssen umgestellt werden.

## Room, language and sensors / Raum, Sprache und Sensoren

| Key | Default | Description / Bedeutung |
| --- | --- | --- |
| `type` | `custom:ha-room-temp-humidity-card` | Unique supported card type / einziger Kartentyp |
| `name` | Localized `Klima` | Room name / Raumname |
| `language` | `auto` | `auto`, `de`, `en`, `fr`, `es`, `it`, `nl`, `pl`; unsupported languages fall back to English / Rückfall auf Englisch |
| `temperature_entity` | empty | Indoor temperature / Innentemperatur |
| `humidity_entity` | empty | Indoor relative humidity / relative Raumfeuchte |
| `outdoor_temperature_entity` | empty | Outdoor temperature / Außentemperatur |
| `outdoor_humidity_entity` | empty | Outdoor relative humidity / relative Außenfeuchte |

## Ventilation / Lüftung

| Key | Default | Description / Bedeutung |
| --- | --- | --- |
| `show_ventilation` | `true` | Show moisture recommendation / Lüftungsempfehlung anzeigen |
| `show_absolute_humidity` | `false` | Show calculated indoor/outdoor g/m³ when advice is enabled / absolute Feuchte anzeigen |
| `minimum_indoor_humidity` | `60` | RH threshold 0–100% / Raumfeuchteschwelle |
| `minimum_difference` | `0` | Minimum indoor minus outdoor absolute humidity difference, nonnegative / Mindestdifferenz |
| `ventilation_yes_text` | localized | Recommended text / Text Lüften empfohlen |
| `ventilation_no_text` | localized | Not recommended text / Text Lüften nicht notwendig |
| `ventilation_unknown_text` | localized | Unknown text / Text Status unbekannt |
| `ventilation_yes_color` | `#ff0000` | Recommended color / Farbe Lüften empfohlen |
| `ventilation_no_color` | `#008000` | Not recommended color / Farbe Lüften nicht notwendig |
| `ventilation_unknown_color` | `#808080` | Unknown color / Farbe Status unbekannt |

Explicitly configured texts stay as entered. Remove their overrides or use the editor reset action to restore translations. / Eigene Texte bleiben erhalten; zum Übersetzen Standard-Lüftungstexte wiederherstellen.

## Humidity colors / Feuchtefarben

| Key | Default | Description / Bedeutung |
| --- | --- | --- |
| `humidity_color_mode` | `steps` | `steps` or `gradient` / Stufen oder Verlauf |
| `humidity_base_color` | `#006400` | Base color below first step / Grundfarbe |
| `humidity_levels` | see below | List of `from` thresholds (0–100%) and `color` strings / Liste aus Schwelle und Farbe |
| `humidity_gradient_start` | `60` | Start point / Startpunkt |
| `humidity_gradient_middle` | `70` | Middle point / Mittelpunkt |
| `humidity_gradient_end` | `80` | End point / Endpunkt |
| `humidity_gradient_start_color` | `#228b22` | Start color / Startfarbe |
| `humidity_gradient_middle_color` | `#ffa500` | Middle color / Mittelfarbe |
| `humidity_gradient_end_color` | `#ff0000` | End color / Endfarbe |

Default fixed levels / Standard-Stufen:

```yaml
humidity_levels:
  - from: 50
    color: '#228b22'
  - from: 60
    color: '#ffa500'
  - from: 65
    color: '#ff4500'
  - from: 70
    color: '#ff0000'
  - from: 75
    color: '#8a2be2'
```

The highest reached step wins. Gradient points must be strictly increasing; invalid ordering falls back to default positions. The gradient changes the entire filled bar color. The bar's color mode does not affect ventilation advice. / Die höchste erreichte Stufe gilt. Ungültig angeordnete Verlaufspunkte fallen auf Standardpositionen zurück. Die Balkenfarbe beeinflusst die Lüftungsempfehlung nicht.

## Icons / Symbole

| Key | Default | Description / Bedeutung |
| --- | --- | --- |
| `room_icon` | `mdi:thermometer` | Room icon / Raum-Icon |
| `room_icon_color` | `#ffa500` | Room icon color / Raum-Icon-Farbe |
| `humidity_icon` | `mdi:water-percent` | Humidity icon / Feuchte-Icon |
| `humidity_icon_color` | `#00bfff` | Humidity icon color / Feuchte-Icon-Farbe |

## Appearance / Darstellung

| Key | Default | Description / Bedeutung |
| --- | --- | --- |
| `text_color` | `#ffffff` | Main text color / Textfarbe |
| `background_color` | `#000000` | Background RGB / Hintergrundfarbe |
| `background_opacity` | `0` | 0–100% opacity / Hintergrunddeckkraft |
| `border_color` | `#ffffff` | Border RGB / Rahmenfarbe |
| `border_opacity` | `100` | 0–100% opacity / Rahmendeckkraft |
| `border_width` | `0` | 0–8 px, zero means no border / Rahmenbreite |
| `border_radius` | `12` | 0–40 px / Eckenradius |
| `show_shadow` | `true` | Enable card shadow / Schatten anzeigen |

Choose colors suitable for the dashboard theme. The card preserves explicitly configured colors, rather than automatically changing them when HA switches themes. Background opacity does not make the text transparent. / Farben passend zum Dashboard-Theme wählen. Individuell eingestellte Farben bleiben bei einem Theme-Wechsel erhalten. Hintergrunddeckkraft und Textsichtbarkeit sind unabhängig.
