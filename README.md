# Room Temp & Humidity Card

A lightweight Home Assistant dashboard card for **room temperature, relative humidity and optional moisture-based ventilation advice**. Configure it using the visual editor or YAML—no additional template sensors or external JavaScript libraries required.

**Languages:** English, German, French, Spanish, Italian, Dutch and Polish.

[English](#english) · [Deutsch](#deutsch) · [Screenshots](#screenshots) · [Changelog](CHANGELOG.md)

## Screenshots

| Light theme | Dark theme |
| --- | --- |
| ![Room Temp & Humidity Card – light](docs/screenshots/room-light.webp) | ![Room Temp & Humidity Card – dark](docs/screenshots/room-dark.webp) |

![Multiple room cards in a Home Assistant dashboard](docs/screenshots/dashboard-multiple-rooms.webp)

[More screenshots](docs/screenshots/README.md) · [Visual editor guide (English)](docs/visual-configuration.md) · [Bebilderte Anleitung (Deutsch)](docs/visual-configuration.de.md)

## English

### Features

- Indoor temperature and relative humidity with a configurable color indicator.
- Optional ventilation recommendation using indoor and outdoor temperature and humidity.
- Optional calculated absolute humidity display (g/m³), without additional sensors.
- Adjustable humidity thresholds or a smooth three-point color gradient.
- Individual room icons, icon colors, text colors, backgrounds, borders and transparency.
- Visual editor and YAML support; tap a reading to open its Home Assistant entity details.
- Seven interface languages; `language: auto` follows your Home Assistant language.

### Install via HACS

1. In **HACS**, search for **Room Temp & Humidity Card**. While the card is not yet in the official catalog, add `https://github.com/goto-one/ha-room-temp-humidity-card` under **Custom repositories** (category **Dashboard**).
2. Install the card and reload your dashboard.
3. Add **Room Temp & Humidity Card**, then select your indoor sensors in its visual editor. For ventilation advice, also select outdoor temperature and humidity sensors.

### YAML example

You can configure everything in the visual editor. If you prefer YAML, replace the example entity IDs with your own:

```yaml
type: custom:ha-room-temp-humidity-card
name: Living room
temperature_entity: sensor.living_room_temperature
humidity_entity: sensor.living_room_humidity
outdoor_temperature_entity: sensor.outdoor_temperature
outdoor_humidity_entity: sensor.outdoor_humidity
```

[All configuration options](docs/configuration.md) · [More YAML examples](examples/README.md)

### Updating from previous versions

**Since v1.5.3, the card has one unique type:** `custom:ha-room-temp-humidity-card`.

If you used this project's `custom:klima-card` or `custom:room-climate-card`, change the `type:` line in each affected dashboard card. All other current settings and sensor assignments can stay. If your YAML still contains `temperature_icon_color`, rename it to `room_icon_color`.

**Important:** The separate project `hyperfelixations/room-climate-card` uses `custom:room-climate-card` too. Only migrate cards belonging to **this** project, not the other project's dashboards.

The HACS JavaScript resource is now `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js`. Once the new installation works, remove any obsolete resource belonging to the former version of this project. Do not load both versions.

### How ventilation advice works

When indoor relative humidity reaches the configured threshold (default **60%**), the card compares calculated indoor and outdoor absolute humidity. If the indoor value is higher by more than the chosen minimum difference, it recommends ventilation; otherwise it does not. Missing required measurements produce an unknown state.

This is a **moisture-reduction indicator**, not a comprehensive assessment of fresh-air needs, CO₂ or mold risk.

### Manual installation

If you do not use HACS, download `ha-room-temp-humidity-card.js` from [Releases](https://github.com/goto-one/ha-room-temp-humidity-card/releases), copy it to `/config/www/`, and register `/local/ha-room-temp-humidity-card.js` as a JavaScript module under **Settings → Dashboards → Resources**. Reload the dashboard. Do not register a second manual resource if HACS already manages the card.

## Deutsch

### Funktionen

- Raumtemperatur und relative Luftfeuchtigkeit mit farbiger Feuchteanzeige.
- Optionale Lüftungsempfehlung anhand der Innen- und Außentemperatur sowie Luftfeuchtigkeit.
- Optional berechnete absolute Luftfeuchtigkeit (g/m³), ohne zusätzliche Sensoren.
- Einstellbare Feuchteschwellen oder fließender Farbverlauf mit drei Farbpunkten.
- Individuelle Raum-Icons, Farben, Hintergrund, Rahmen und Transparenz.
- Grafischer Editor oder YAML; Antippen der Messwerte öffnet die Entitätsdetails.
- Sieben Sprachen; mit `language: auto` wird die Home-Assistant-Sprache übernommen.

### Installation über HACS

1. In **HACS** nach **Room Temp & Humidity Card** suchen. Solange die Karte noch nicht im offiziellen Katalog steht, unter **Benutzerdefinierte Repositories** die Adresse `https://github.com/goto-one/ha-room-temp-humidity-card` mit Kategorie **Dashboard** hinzufügen.
2. Die Karte installieren und das Dashboard neu laden.
3. **Room Temp & Humidity Card** hinzufügen und im grafischen Editor die Innensensoren auswählen. Für die Lüftungsempfehlung auch Außentemperatur und Außenluftfeuchtigkeit zuweisen.

### YAML-Beispiel

Die Einrichtung ist vollständig über den grafischen Editor möglich. Für YAML die Beispiel-Entitäten ersetzen:

```yaml
type: custom:ha-room-temp-humidity-card
name: Bad
temperature_entity: sensor.bad_temperatur
humidity_entity: sensor.bad_luftfeuchtigkeit
outdoor_temperature_entity: sensor.aussen_temperatur
outdoor_humidity_entity: sensor.aussen_luftfeuchtigkeit
```

[Alle Einstellungen](docs/configuration.md) · [Weitere YAML-Beispiele](examples/README.md) · [Bebilderte deutsche Anleitung](docs/visual-configuration.de.md)

### Umstieg von älteren Versionen

**Seit v1.5.3 gibt es nur noch einen Kartentyp:** `custom:ha-room-temp-humidity-card`.

Bei bisherigen Karten **dieses Projekts** mit `custom:klima-card` oder `custom:room-climate-card` einfach die `type:`-Zeile ändern. Sensorzuordnungen und übrige aktuelle Einstellungen bleiben bestehen. Falls `temperature_icon_color` verwendet wird, diesen Schlüssel in `room_icon_color` umbenennen.

**Achtung:** Das separate Projekt `hyperfelixations/room-climate-card` verwendet ebenfalls `custom:room-climate-card`. Dessen Karten bitte **nicht** umstellen.

Die neue HACS-Ressource lautet `/hacsfiles/ha-room-temp-humidity-card/ha-room-temp-humidity-card.js`. Alte Ressourceneinträge unseres bisherigen Projekts erst entfernen, wenn die neue Karte funktioniert. Nicht beide Versionen gleichzeitig laden.

### So funktioniert die Lüftungsempfehlung

Ab der eingestellten Luftfeuchteschwelle im Raum (Standard **60 %**) vergleicht die Karte die berechnete absolute Feuchte innen und außen. Ist die Innenluft um mehr als die eingestellte Mindestdifferenz feuchter, empfiehlt die Karte zu lüften. Bei fehlenden Messwerten erscheint ein unbekannter Status.

Das ist eine **Orientierung zum Entfeuchtungspotenzial**, keine vollständige Bewertung von Frischluftbedarf, CO₂ oder Schimmelrisiko.

### Manuelle Installation

Ohne HACS die Datei `ha-room-temp-humidity-card.js` aus den [Releases](https://github.com/goto-one/ha-room-temp-humidity-card/releases) nach `/config/www/` kopieren. Unter **Einstellungen → Dashboards → Ressourcen** `/local/ha-room-temp-humidity-card.js` als JavaScript-Modul registrieren und das Dashboard neu laden. Bei einer HACS-Installation keine zweite manuelle Ressource anlegen.

## Support and project information

**Verified in Home Assistant:** v1.5.3 was installed through HACS and its card functionality was checked successfully on a real Home Assistant instance on 30 December 2026.

[GitHub Issues](https://github.com/goto-one/ha-room-temp-humidity-card/issues) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [MIT License](LICENSE)
