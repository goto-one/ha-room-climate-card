# Room Temp & Humidity Card for Home Assistant

**Version 1.5.3** · A lightweight, standalone dashboard card for room temperature, relative humidity and moisture-based ventilation advice.

[English](#english) · [Deutsch](#deutsch) · [Screenshots](#screenshots) · [Changelog](CHANGELOG.md)

## Screenshots

The same bathroom card in a real Home Assistant dashboard, with identical readings and individual colors for each theme:

| Light appearance | Dark appearance |
| --- | --- |
| ![Room Temp & Humidity Card in light mode](docs/screenshots/room-light.webp) | ![Room Temp & Humidity Card in dark mode](docs/screenshots/room-dark.webp) |

![Multiple room cards in a real Home Assistant dashboard](docs/screenshots/dashboard-multiple-rooms.webp)

[Full screenshot gallery](docs/screenshots/README.md) · [Visual configuration guide (English)](docs/visual-configuration.md) · [Bebilderte Einrichtungsanleitung (Deutsch)](docs/visual-configuration.de.md)

## English

[Step-by-step illustrated configuration guide](docs/visual-configuration.md) · [Complete YAML examples](examples/README.md) · [Configuration reference](docs/configuration.md)

Room Temp & Humidity Card brings the indoor climate of each room together in a compact card. No additional custom cards, external JavaScript libraries or template helpers are required. Everything runs locally in the Home Assistant frontend. The card and visual editor support seven languages: English, German, French, Spanish, Italian, Dutch and Polish.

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

1. Open HACS and search for **Room Temp & Humidity Card**.
2. If the card is not listed in your HACS catalog, open **Custom repositories** from the three-dot menu, add `https://github.com/goto-one/ha-room-temp-humidity-card` and select **Dashboard** (called Lovelace in some older versions).
3. Find **Room Temp & Humidity Card** and download the card. Reload the dashboard.
4. Edit your dashboard, add a card and select **Room Temp & Humidity Card**. Alternatively use `type: custom:ha-room-temp-humidity-card` in a manual card.
5. Assign your indoor sensors and, if ventilation advice is enabled, your outdoor sensors.

After renaming the repository, the HACS resource is `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js`. Remove any previously registered project resource once the new installation works.

If you are switching from a manual installation to HACS, make sure only one resource for this card is registered. Remove the old manual resource after the HACS installation, and keep the old file as a backup until the new installation works. Do not register a second copy of the script.

### Manual installation (without HACS)

1. Download `ha-room-temp-humidity-card.js` from the [release](https://github.com/goto-one/ha-room-temp-humidity-card/releases) or the repository. Copy it to `/config/www/ha-room-temp-humidity-card.js`. Creating the `www` directory for the first time may require a Home Assistant restart.
2. In Settings > Dashboards > Resources, register `/local/ha-room-temp-humidity-card.js?v=1.5.3` as a JavaScript module. Enable advanced mode if necessary. If resources are managed in YAML, register the module there instead.
3. Reload your browser and add Room Temp & Humidity Card.

### Example YAML

Replace the example entity IDs with your own sensor IDs.

```yaml
type: custom:ha-room-temp-humidity-card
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

### Breaking change: one-time migration to v1.5.3

This project now uses **one name only**. All older custom element names and script/resource filenames have been retired; no compatibility aliases are registered. After updating, replace the `type:` field in your existing dashboard YAML:

```yaml
# Former type: custom:klima-card or custom:room-climate-card or custom:goto-one-room-climate-card
type: custom:ha-room-temp-humidity-card
```

All sensor entity IDs, humidity thresholds, room names and ventilation settings stay the same. Existing appearance colors remain unchanged when stored under the current keys. If your YAML still uses `temperature_icon_color`, rename that setting to `room_icon_color`. The older `custom:room-climate-card` name is also used by a **different HACS card** (`hyperfelixations/room-climate-card`), which continues to own that name; do not migrate that other project's dashboards.

**Resource filename also changes.** HACS uses `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js` after the repository is renamed and installed under its new slug. If Home Assistant still has the old JavaScript resource registered, remove that old resource and make sure only the new one loads; in a manual installation switch to `/local/ha-room-temp-humidity-card.js?v=1.5.3`. Back up your dashboard and resources first.

The repository has been renamed to [`goto-one/ha-room-temp-humidity-card`](https://github.com/goto-one/ha-room-temp-humidity-card), and the existing [HACS catalog pull request #17063](https://github.com/hacs/default/pull/17063) has been updated to the new repository slug. Catalog approval is still pending.

### Verified in a real Home Assistant installation (30 December 2026)

Version **1.5.3** was installed through **HACS** on a running Home Assistant instance after the project rename. A dashboard card using `type: custom:ha-room-temp-humidity-card` loaded successfully, and the maintainer confirmed that the card functions worked in practice. This is a real-world installation and functionality smoke test; it does not claim that every possible migration path or configuration was exercised.

### How ventilation advice works

Below the configured indoor relative humidity threshold, the card does not recommend moisture-driven ventilation. At or above that threshold it compares calculated indoor and outdoor absolute humidity. If the indoor value exceeds the outdoor value by more than the configured minimum difference, ventilation is recommended. Otherwise it is not recommended. If required values are missing at this stage, the status is unknown.

The comparison is a simplified estimate of the potential to reduce moisture, not a comprehensive ventilation, mold or CO₂ assessment. With large temperature differences, a humidity ratio or dew point comparison is physically more accurate. Fresh-air needs are independent of this recommendation.

## Deutsch

[Bebilderte Schritt-für-Schritt-Anleitung](docs/visual-configuration.de.md) · [Vollständige YAML-Beispiele](examples/README.md) · [Konfigurationsreferenz](docs/configuration.md)

Die Room Temp & Humidity Card zeigt Raumtemperatur, relative Luftfeuchte und eine optionale feuchtebezogene Lüftungsempfehlung in einer kompakten Karte. Zusätzliche Custom Cards, externe JavaScript-Bibliotheken und Template-Helfer sind nicht erforderlich. Karte und grafischer Editor unterstützen sieben Sprachen: Deutsch, Englisch, Französisch, Spanisch, Italienisch, Niederländisch und Polnisch.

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

1. HACS öffnen und nach **Room Temp & Humidity Card** suchen.
2. Falls die Karte im HACS-Katalog noch nicht aufgeführt ist, im Drei-Punkte-Menü **Benutzerdefinierte Repositories / Custom repositories** öffnen, `https://github.com/goto-one/ha-room-temp-humidity-card` eintragen und die Kategorie **Dashboard** (in älteren Versionen ggf. Lovelace) wählen.
3. Room Temp & Humidity Card in HACS öffnen und herunterladen. Das Dashboard neu laden.
4. Dashboard bearbeiten, neue Karte hinzufügen und **Room Temp & Humidity Card** auswählen. Alternativ `type: custom:ha-room-temp-humidity-card` als manuelle Karte verwenden.
5. Im grafischen Editor die Entitäten zuweisen. Für die Lüftungsempfehlung werden die Außenwerte zusätzlich benötigt.

Nach Umbenennung des Repositories lautet die HACS-Ressource `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js`. Alte Ressourceneinträge nach erfolgreicher Installation entfernen.

Falls du bereits die manuell installierte Karte verwendest, stelle sicher, dass nur eine JavaScript-Ressource für die Karte geladen wird. Entferne nach der HACS-Installation den bisherigen manuellen Ressourceneintrag, aber behalte die alte Datei zunächst als Sicherung.

### Manuelle Installation (ohne HACS)

1. `ha-room-temp-humidity-card.js` aus diesem Repository oder dem [Release](https://github.com/goto-one/ha-room-temp-humidity-card/releases) herunterladen und nach `/config/www/ha-room-temp-humidity-card.js` kopieren. Falls `www` neu angelegt wird, kann ein Neustart erforderlich sein.
2. Unter Einstellungen > Dashboards > Ressourcen `/local/ha-room-temp-humidity-card.js?v=1.5.3` als JavaScript-Modul hinzufügen. Ggf. den erweiterten Modus aktivieren. Wenn Ressourcen per YAML verwaltet werden, stattdessen dort eintragen.
3. Den Browser neu laden und die Karte hinzufügen.

Beispiel für einen Raum mit Lüftungsempfehlung (Entitäts-IDs ersetzen):

```yaml
type: custom:ha-room-temp-humidity-card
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

### Einmalige Migration auf v1.5.3

Ab dieser Version gibt es **genau einen Kartentyp und einen Editor**, ohne alte Aliasse. Für unsere bisherigen Dashboards mit `type: custom:klima-card`, `type: custom:room-climate-card` oder `type: custom:goto-one-room-climate-card` muss die `type`-Zeile einmalig ersetzt werden:

```yaml
type: custom:ha-room-temp-humidity-card
```

Entitäten, Feuchteschwellen, Raumnamen und Lüftungseinstellungen bleiben unverändert. Bestehende Farben mit aktuellen Schlüsseln bleiben erhalten. Falls dein YAML noch `temperature_icon_color` verwendet, benenne diesen Schlüssel in `room_icon_color` um. **Achtung:** `custom:room-climate-card` wird auch von der *anderen* HACS-Karte `hyperfelixations/room-climate-card` verwendet. Nur unsere eigenen Dashboards umstellen, nicht die des anderen Projekts.

**Auch die JavaScript-Ressource wird umbenannt:** Nach Umbenennung und Neuinstallation unter dem neuen Repositorynamen lautet sie `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js`; bei manueller Installation `/local/ha-room-temp-humidity-card.js?v=1.5.3`. Alte Ressourceneinträge nach erfolgreicher Installation entfernen. Vorher Dashboards und Ressourcen sichern.

Das Repository wurde in [`goto-one/ha-room-temp-humidity-card`](https://github.com/goto-one/ha-room-temp-humidity-card) umbenannt. Der bestehende [HACS-Pull-Request #17063](https://github.com/hacs/default/pull/17063) enthält bereits den neuen Repositorynamen; die Freigabe durch die Maintainer steht noch aus.

### In Home Assistant praktisch getestet (30. Dezember 2026)

Die Version **1.5.3** wurde nach der Umbenennung über **HACS** in einer laufenden Home-Assistant-Installation installiert. Eine Dashboard-Karte mit `type: custom:ha-room-temp-humidity-card` wurde erfolgreich angezeigt; der Maintainer hat bestätigt, dass die Kartenfunktionen in der Praxis funktionieren. Das bestätigt die Installation und den Funktionstest, ist aber keine Aussage darüber, dass jeder denkbare Migrationsweg oder jede Konfiguration getestet wurde.

### Lüftungsbewertung

Unterhalb der eingestellten Raumfeuchteschwelle wird keine feuchtebedingte Lüftung empfohlen. Ab der Schwelle vergleicht die Karte die aus Temperatur und relativer Feuchte berechnete absolute Feuchte innen und außen. Die Empfehlung erscheint, wenn die Differenz den eingestellten Mindestwert überschreitet. Bei fehlenden notwendigen Messwerten wird der Status als unbekannt angezeigt.

Die Berechnung ist eine vereinfachte Einschätzung des Entfeuchtungspotenzials und keine umfassende Lüftungs-, Schimmel- oder CO₂-Bewertung. Bei großen Temperaturunterschieden ist ein Vergleich der Mischungsverhältnisse bzw. des Taupunkts physikalisch genauer. Frischluftbedarf wird dadurch nicht bewertet.

## Compatibility and development

Version 1.5.3 introduces a clean, distinct namespace and filename with no runtime aliases. All calculations, colors, the visual editor and seven supported languages are retained. The immutable v1.5.0 reference in the test fixtures is used only for regression testing, never packaged as the HACS runtime asset.

A real Home Assistant installation and functionality check was completed for **v1.5.3 via HACS** on 30 December 2026 (documented above). The automated test suite additionally checks simulated Home Assistant states; it does not replace testing other devices or installation paths. The [real HA smoke-test checklist](docs/HA_SMOKE_TEST.md) remains available for future releases. Edit `src/`, not the built asset. See [architecture](docs/ARCHITECTURE.md), [coding style](docs/CODING_STYLE.md), [contributing](CONTRIBUTING.md) and [release process](docs/RELEASING.md).

[MIT License](LICENSE) · [Changelog](CHANGELOG.md)
