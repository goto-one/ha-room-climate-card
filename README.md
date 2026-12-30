# Room Temp & Humidity Card

**Version 1.5.4**

A lightweight Home Assistant dashboard card for **room temperature, relative humidity and optional moisture-based ventilation advice**. Configure it using the visual editor or YAML—no additional template sensors or external JavaScript libraries required.

**Languages:** English, German, French, Spanish, Italian, Dutch and Polish.

[English](#english) · [Deutsch](#deutsch) · [Screenshots](#screenshots) · [Changelog](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/CHANGELOG.md)

## Screenshots

| Light theme | Dark theme |
| --- | --- |
| ![Room Temp & Humidity Card – light](https://raw.githubusercontent.com/goto-one/ha-room-temp-humidity-card/v1.5.4/docs/screenshots/room-light.webp) | ![Room Temp & Humidity Card – dark](https://raw.githubusercontent.com/goto-one/ha-room-temp-humidity-card/v1.5.4/docs/screenshots/room-dark.webp) |

![Multiple room cards in a Home Assistant dashboard](https://raw.githubusercontent.com/goto-one/ha-room-temp-humidity-card/v1.5.4/docs/screenshots/dashboard-multiple-rooms.webp)

[More screenshots](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/docs/screenshots/README.md) · [Visual editor guide (English)](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/docs/visual-configuration.md) · [Bebilderte Anleitung (Deutsch)](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/docs/visual-configuration.de.md)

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

[All configuration options](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/docs/configuration.md) · [More YAML examples](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/examples/README.md)

### Updating from an earlier version

**Breaking change:** The old card type has been replaced. If your dashboard previously used this card type:

```yaml
type: custom:klima-card
```

change it to:

```yaml
type: custom:ha-room-temp-humidity-card
```

The former type is shown **for migration only**; it is no longer registered by the card. Your existing sensor assignments and ventilation settings can stay unchanged. See the [changelog](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/CHANGELOG.md) for the full migration details.

### How ventilation advice works

When indoor relative humidity reaches the configured threshold (default **60%**), the card compares calculated indoor and outdoor absolute humidity. If the indoor value is higher by more than the chosen minimum difference, it recommends ventilation; otherwise it does not. Missing required measurements produce an unknown state.

This is a **moisture-reduction indicator**, not a comprehensive assessment of fresh-air needs, CO₂ or mold risk.

### Tested on a real Home Assistant installation

The functionality included in **v1.5.4** was verified on **30 December 2026** using **HACS** on a real Home Assistant installation. The card loaded under `custom:ha-room-temp-humidity-card`, and its functions were confirmed working. This release changes documentation and the displayed version only, not the tested functionality.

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

[Alle Einstellungen](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/docs/configuration.md) · [Weitere YAML-Beispiele](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/examples/README.md) · [Bebilderte deutsche Anleitung](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/docs/visual-configuration.de.md)

### Umstieg von einer älteren Version

**Wichtige Umstellung:** Der bisherige Kartentyp wurde ersetzt. Wenn in deinem Dashboard noch dieser alte Typ steht:

```yaml
type: custom:klima-card
```

ändere ihn auf:

```yaml
type: custom:ha-room-temp-humidity-card
```

Der alte Typ ist hier **nur zur Migration dokumentiert** und wird nicht mehr von der Card registriert. Sensorzuordnungen und Lüftungseinstellungen bleiben bestehen. Weitere Details stehen im [Changelog](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/CHANGELOG.md).

### So funktioniert die Lüftungsempfehlung

Ab der eingestellten Luftfeuchteschwelle im Raum (Standard **60 %**) vergleicht die Karte die berechnete absolute Feuchte innen und außen. Ist die Innenluft um mehr als die eingestellte Mindestdifferenz feuchter, empfiehlt die Karte zu lüften. Bei fehlenden Messwerten erscheint ein unbekannter Status.

Das ist eine **Orientierung zum Entfeuchtungspotenzial**, keine vollständige Bewertung von Frischluftbedarf, CO₂ oder Schimmelrisiko.

### Auf einem echten Home Assistant getestet

Die in **v1.5.4** enthaltene Funktionalität wurde am **30. Dezember 2026** auf einer echten Home-Assistant-Installation mit **HACS** geprüft. Die Karte wurde unter `custom:ha-room-temp-humidity-card` geladen und ihre Funktionen wurden als funktionsfähig bestätigt. Diese Version aktualisiert lediglich Dokumentation und Versionsanzeige, nicht die getestete Funktionalität.

### Manuelle Installation

Ohne HACS die Datei `ha-room-temp-humidity-card.js` aus den [Releases](https://github.com/goto-one/ha-room-temp-humidity-card/releases) nach `/config/www/` kopieren. Unter **Einstellungen → Dashboards → Ressourcen** `/local/ha-room-temp-humidity-card.js` als JavaScript-Modul registrieren und das Dashboard neu laden. Bei einer HACS-Installation keine zweite manuelle Ressource anlegen.

## Support and project information

[GitHub Issues](https://github.com/goto-one/ha-room-temp-humidity-card/issues) · [Changelog](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/CHANGELOG.md) · [Contributing](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/CONTRIBUTING.md) · [MIT License](https://github.com/goto-one/ha-room-temp-humidity-card/blob/main/LICENSE)
