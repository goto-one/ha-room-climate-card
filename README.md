# Room Climate Card for Home Assistant

**Version 1.5.2** · A lightweight, standalone dashboard card for room temperature, relative humidity and moisture-based ventilation advice.

[English](#english) · [Deutsch](#deutsch) · [Screenshots](#screenshots) · [Changelog](CHANGELOG.md)

## Screenshots

The same bathroom card in a real Home Assistant dashboard, with identical readings and individual colors for each theme:

| Light appearance | Dark appearance |
| --- | --- |
| ![Room Climate Card in light mode](docs/screenshots/room-light.webp) | ![Room Climate Card in dark mode](docs/screenshots/room-dark.webp) |

![Multiple room cards in a real Home Assistant dashboard](docs/screenshots/dashboard-multiple-rooms.webp)

[Full screenshot gallery](docs/screenshots/README.md) · [Visual configuration guide (English)](docs/visual-configuration.md) · [Bebilderte Einrichtungsanleitung (Deutsch)](docs/visual-configuration.de.md)

## English

[Step-by-step illustrated configuration guide](docs/visual-configuration.md) · [Complete YAML examples](examples/README.md) · [Configuration reference](docs/configuration.md)

Room Climate Card brings the indoor climate of each room together in a compact card. No additional custom cards, external JavaScript libraries or template helpers are required. Everything runs locally in the Home Assistant frontend. The card and visual editor support seven languages: English, German, French, Spanish, Italian, Dutch and Polish.

### Languages

In the visual editor, choose **Language** in **Room and sensors**. `language: auto` (default) follows Home Assistant's language; unsupported languages fall back to English. Choose `de`, `en`, `fr`, `es`, `it`, `nl` or `pl` to override the language for a single card. All card-owned labels, hints, default ventilation messages and tooltips are translated locally. Native Home Assistant picker controls may still use the Home Assistant interface language. Explicitly saved room names and ventilation messages are kept as entered, even if they match a previous default. Use **Restore default ventilation texts** to remove overrides and activate translated defaults. Numeric formatting is unchanged.

### Features

- Indoor temperature and relative humidity with a color-coded humidity bar.
- Optional automatic moisture-based ventilation advice using indoor and outdoor temperature and relative humidity.
- Configurable indoor humidity threshold (default 60%) and minimum absolute humidity difference.
- Optional display of calculated absolute humidity (g/m³). No separate absolute humidity sensors are needed.
- Fixed humidity color thresholds or smooth color transitions with three configurable color points (defaults: 60 / 70 / 80%). The start color remains constant until the configured start point.
- Custom room icons, humidity icons and independent icon colors.
- Configurable text color, background and border color, independent opacity, border width, corner radius and shadow.
- Visual configuration or YAML. Clicking the temperature or humidity opens the respective entity details.

### Installation via HACS

1. Open HACS and search for **Room Climate Card**.
2. If the card is not listed in your HACS catalog, open **Custom repositories** from the three-dot menu, add `https://github.com/goto-one/ha-room-climate-card` and select **Dashboard** (called Lovelace in some older versions).
3. Find **Room Climate Card** and download the card. Reload the dashboard.
4. Edit your dashboard, add a card and select **Room Climate Card**. Alternatively use `type: custom:room-climate-card` in a manual card.
5. Assign your indoor sensors and, if ventilation advice is enabled, your outdoor sensors.

The standard HACS resource is `/hacsfiles/ha-room-climate-card/klima-card.js`. Keep that resource if the card is installed through HACS.

If you are switching from a manual installation to HACS, make sure only one resource for this card is registered. Remove the old manual resource after the HACS installation, and keep the old file as a backup until the new installation works. Do not register a second copy of the script.

### Manual installation (without HACS)

1. Download `klima-card.js` from the [release](https://github.com/goto-one/ha-room-climate-card/releases) or the repository. Copy it to `/config/www/klima-card.js`. Creating the `www` directory for the first time may require a Home Assistant restart.
2. In Settings > Dashboards > Resources, register `/local/klima-card.js?v=1.5.2` as a JavaScript module. Enable advanced mode if necessary. If resources are managed in YAML, register the module there instead.
3. Reload your browser and add Room Climate Card.

### Example YAML

Replace the example entity IDs with your own sensor IDs.

```yaml
type: custom:room-climate-card
name: Living room
language: auto
temperature_entity: sensor.living_room_temperature
humidity_entity: sensor.living_room_humidity
outdoor_temperature_entity: sensor.outdoor_temperature
outdoor_humidity_entity: sensor.outdoor_humidity
room_icon: mdi:sofa
minimum_indoor_humidity: 60
humidity_color_mode: gradient
humidity_gradient_start: 60
humidity_gradient_middle: 70
humidity_gradient_end: 80
```

### Upgrading from Klima Card

Room Climate Card is the new name for the existing Klima Card project. All existing `custom:klima-card` configurations remain supported, including edits in the visual editor. New cards use `custom:room-climate-card`.

The JavaScript file deliberately remains `klima-card.js` so existing resource URLs and HACS installations do not require a filename migration. Keep only one copy of the module registered. For manual installations, replace the existing file and update the version query in the resource URL. There is no need to change existing card YAML, entity assignments, colors or thresholds.

### How ventilation advice works

Below the configured indoor relative humidity threshold, the card does not recommend moisture-driven ventilation. At or above that threshold it compares calculated indoor and outdoor absolute humidity. If the indoor value exceeds the outdoor value by more than the configured minimum difference, ventilation is recommended. Otherwise it is not recommended. If required values are missing at this stage, the status is unknown.

The comparison is a simplified estimate of the potential to reduce moisture, not a comprehensive ventilation, mold or CO₂ assessment. With large temperature differences, a humidity ratio or dew point comparison is physically more accurate. Fresh-air needs are independent of this recommendation.

## Deutsch

[Bebilderte Schritt-für-Schritt-Anleitung](docs/visual-configuration.de.md) · [Vollständige YAML-Beispiele](examples/README.md) · [Konfigurationsreferenz](docs/configuration.md)

Die Room Climate Card zeigt Raumtemperatur, relative Luftfeuchte und eine optionale feuchtebezogene Lüftungsempfehlung in einer kompakten Karte. Zusätzliche Custom Cards, externe JavaScript-Bibliotheken und Template-Helfer sind nicht erforderlich. Karte und grafischer Editor unterstützen sieben Sprachen: Deutsch, Englisch, Französisch, Spanisch, Italienisch, Niederländisch und Polnisch.

### Sprachen

Im grafischen Editor unter **Raum und Sensoren → Sprache** lässt sich die Sprache einstellen. `language: auto` (Standard) übernimmt die Home-Assistant-Sprache; nicht unterstützte Sprachen fallen auf Englisch zurück. Alternativ `de`, `en`, `fr`, `es`, `it`, `nl` oder `pl` pro Karte festlegen. Karteneigene Beschriftungen, Hilfetexte, Standard-Lüftungstexte und Tooltips werden lokal übersetzt. Die eingebauten Home-Assistant-Auswahldialoge können weiterhin die HA-Oberflächensprache verwenden. Explizit gespeicherte Raumnamen und Lüftungstexte bleiben unverändert, auch wenn sie einem früheren Standard entsprechen. Mit **Standard-Lüftungstexte wiederherstellen** werden eigene Texte entfernt und die übersetzten Standardtexte aktiviert. Zahlenformatierung bleibt unverändert.

### Funktionen

- Frei wählbare Innen- und Außensensoren für Temperatur und relative Luftfeuchte.
- Lüftungsempfehlung mit Raumfeuchteschwelle (Standard 60 %) und Vergleich der intern berechneten absoluten Feuchte.
- Optional sichtbare absolute Feuchte in g/m³; separate Helfer sind nicht erforderlich.
- Feste Feuchtestufen oder fließende Farbbewertung mit drei einstellbaren Farbpunkten (60/70/80 % als Standard). Bis zum Startwert bleibt die Startfarbe unverändert.
- Individuelle Raum- und Feuchtigkeitsicons sowie Farben.
- Hintergrund und Rahmen mit separater Deckkraft, Rahmenbreite, Eckenradius, Schatten und Textfarbe.
- Konfiguration über den visuellen Editor oder YAML. Antippen der Messwerte öffnet die Entitätsdetails.

### Installation über HACS

1. HACS öffnen und nach **Room Climate Card** suchen.
2. Falls die Karte im HACS-Katalog noch nicht aufgeführt ist, im Drei-Punkte-Menü **Benutzerdefinierte Repositories / Custom repositories** öffnen, `https://github.com/goto-one/ha-room-climate-card` eintragen und die Kategorie **Dashboard** (in älteren Versionen ggf. Lovelace) wählen.
3. Room Climate Card in HACS öffnen und herunterladen. Das Dashboard neu laden.
4. Dashboard bearbeiten, neue Karte hinzufügen und **Room Climate Card** auswählen. Alternativ `type: custom:room-climate-card` als manuelle Karte verwenden.
5. Im grafischen Editor die Entitäten zuweisen. Für die Lüftungsempfehlung werden die Außenwerte zusätzlich benötigt.

Die reguläre HACS-Ressource lautet `/hacsfiles/ha-room-climate-card/klima-card.js`. Bei einer HACS-Installation bleibt diese Ressource erhalten.

Falls du bereits die manuell installierte Karte verwendest, stelle sicher, dass nur eine JavaScript-Ressource für die Karte geladen wird. Entferne nach der HACS-Installation den bisherigen manuellen Ressourceneintrag, aber behalte die alte Datei zunächst als Sicherung.

### Manuelle Installation (ohne HACS)

1. `klima-card.js` aus diesem Repository oder dem [Release](https://github.com/goto-one/ha-room-climate-card/releases) herunterladen und nach `/config/www/klima-card.js` kopieren. Falls `www` neu angelegt wird, kann ein Neustart erforderlich sein.
2. Unter Einstellungen > Dashboards > Ressourcen `/local/klima-card.js?v=1.5.2` als JavaScript-Modul hinzufügen. Ggf. den erweiterten Modus aktivieren. Wenn Ressourcen per YAML verwaltet werden, stattdessen dort eintragen.
3. Den Browser neu laden und die Karte hinzufügen.

Beispiel für einen Raum mit Lüftungsempfehlung (Entitäts-IDs ersetzen):

```yaml
type: custom:room-climate-card
name: Bad
language: de
temperature_entity: sensor.bad_temperatur
humidity_entity: sensor.bad_luftfeuchtigkeit
outdoor_temperature_entity: sensor.aussen_temperatur
outdoor_humidity_entity: sensor.aussen_luftfeuchtigkeit
room_icon: mdi:shower
minimum_indoor_humidity: 60
minimum_difference: 0.5
humidity_color_mode: gradient
humidity_gradient_start: 60
humidity_gradient_middle: 70
humidity_gradient_end: 80
```

Weitere Beispiele und alle Einstellungen sind in der [Einrichtungsanleitung](docs/visual-configuration.de.md) beschrieben.

### Update von Klima Card

Room Climate Card ist der neue Name unserer bisherigen Klima Card. Bestehende Karten mit `type: custom:klima-card` bleiben vollständig verwendbar, auch im grafischen Editor. Neue Karten verwenden `type: custom:room-climate-card`.

Der JavaScript-Dateiname `klima-card.js` bleibt bewusst unverändert, damit bestehende Ressourcen und HACS-Installationen keine Dateimigration benötigen. Bei manueller Installation die vorhandene Datei ersetzen und die Versionsangabe der Ressourcen-URL aktualisieren. Es ist nicht erforderlich, die Sensoren oder das Aussehen der bestehenden Karten neu zu konfigurieren. Nur eine Kopie des Moduls laden.

### Lüftungsbewertung

Unterhalb der eingestellten Raumfeuchteschwelle wird keine feuchtebedingte Lüftung empfohlen. Ab der Schwelle vergleicht die Karte die aus Temperatur und relativer Feuchte berechnete absolute Feuchte innen und außen. Die Empfehlung erscheint, wenn die Differenz den eingestellten Mindestwert überschreitet. Bei fehlenden notwendigen Messwerten wird der Status als unbekannt angezeigt.

Die Berechnung ist eine vereinfachte Einschätzung des Entfeuchtungspotenzials und keine umfassende Lüftungs-, Schimmel- oder CO₂-Bewertung. Bei großen Temperaturunterschieden ist ein Vergleich der Mischungsverhältnisse bzw. des Taupunkts physikalisch genauer. Frischluftbedarf wird dadurch nicht bewertet.

## Compatibility and development

Version 1.5.2 is a maintenance release. All 102 existing source messages are covered in seven languages. The build checks translation calls, HTML editor labels and accessibility attributes, localized defaults and icon presets against the complete catalog. Missing, unused, duplicate or empty keys/variants and placeholder mismatches fail validation. The original sensor calculations, styling, configuration keys and both card types are preserved. Automated reference tests compare the new build to v1.5.0; browser tests use simulated Home Assistant states and controls. A real HA update test is still required.

The release asset remains `klima-card.js`. Edit `src/`, not the generated asset. See [architecture](docs/ARCHITECTURE.md), [coding style](docs/CODING_STYLE.md), [contributing](CONTRIBUTING.md) and [release process](docs/RELEASING.md). HACS catalog availability may vary; the custom repository installation remains supported.

[MIT License](LICENSE) · [Changelog](CHANGELOG.md)
