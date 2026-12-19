# Klima Card for Home Assistant

**Version 1.4.1** · Standalone custom dashboard card for temperature, humidity and humidity-based ventilation recommendations.

## Screenshots

### Dashboard examples

<p align="center">
  <img src="klima%20card.png" width="48%">
  <img src="klima%20card2.png" width="48%">
</p>

### Visual configuration editor

Configure your Klima Card directly in Home Assistant.
No YAML editing required.

<p align="center">
  <img src="klimasetting1.png" width="48%">
  <img src="klimasetting2.png" width="48%">
</p>

<p align="center">
  <img src="klimasetting3.png" width="48%">
  <img src="klimasetting4.png" width="48%">
</p>

## Deutsch

Die Klima Card kombiniert Raumtemperatur, einen farbigen Luftfeuchtigkeitsbalken und eine optionale Lüftungsempfehlung. Sie benötigt keine zusätzlichen Custom Cards (Button Card, Card Mod usw.) und keine Template-Helfer. Der grafische Einstellungseditor ist derzeit auf Deutsch.

### Funktionen

- Frei wählbare Sensoren für Temperatur und relative Luftfeuchte innen und außen.
- Lüftungsempfehlung mit Raumfeuchteschwelle (Standard 60 %) und Vergleich der intern berechneten absoluten Feuchte.
- Optional sichtbare absolute Feuchte in g/m³; separate Helfer sind nicht erforderlich.
- Feste Feuchtestufen oder fließende Farbbewertung mit drei einstellbaren Farbpunkten (60/70/80 % als Standard). Bis zum Startwert bleibt die Startfarbe unverändert.
- Individuelle Raum- und Feuchtigkeitsicons sowie Farben.
- Hintergrund und Rahmen mit separater Deckkraft, Rahmenbreite, Eckenradius, Schatten und Textfarbe.
- Konfiguration über den visuellen Editor oder YAML. Antippen der Messwerte öffnet die Entitätsdetails.

### Installation über HACS (benutzerdefiniertes Repository)

1. In HACS das Drei-Punkte-Menü öffnen und **Benutzerdefinierte Repositories / Custom repositories** auswählen.
2. Die URL dieses GitHub-Repositories eintragen und die Kategorie **Dashboard** (in älteren Versionen ggf. Lovelace) wählen.
3. Klima Card in HACS öffnen und herunterladen. Das Dashboard neu laden.
4. Dashboard bearbeiten, neue Karte hinzufügen und **Klima Card** auswählen. Alternativ `type: custom:klima-card` als manuelle Karte verwenden.
5. Im grafischen Editor die Entitäten zuweisen. Für die Lüftungsempfehlung werden die Außenwerte zusätzlich benötigt.

Falls du bereits die manuell installierte Karte verwendest, stelle sicher, dass nur eine JavaScript-Ressource für Klima Card geladen wird. Entferne nach der HACS-Installation den bisherigen manuellen Ressourceneintrag, aber behalte die alte Datei zunächst als Sicherung. Die Kartenkonfigurationen bleiben bestehen.

### Manuelle Installation (ohne HACS)

1. `klima-card.js` aus diesem Repository oder dem Release herunterladen und nach `/config/www/klima-card.js` kopieren. Falls `www` neu angelegt wird, kann ein Neustart erforderlich sein.
2. Unter Einstellungen > Dashboards > Ressourcen `/local/klima-card.js?v=1.4.1` als JavaScript-Modul hinzufügen. Ggf. den erweiterten Modus aktivieren. Wenn Ressourcen per YAML verwaltet werden, stattdessen dort eintragen.
3. Den Browser neu laden und die Karte hinzufügen.

### Konfigurationsbeispiel

Die Entitäts-IDs sind Platzhalter; sie müssen durch die eigenen Sensoren ersetzt werden.

```yaml
type: custom:klima-card
name: Wohnen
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

### Lüftungsbewertung

Unterhalb der eingestellten Raumfeuchteschwelle wird keine feuchtebedingte Lüftung empfohlen. Ab der Schwelle vergleicht die Karte die aus Temperatur und relativer Feuchte berechnete absolute Feuchte innen und außen. Die Empfehlung erscheint, wenn die Differenz den eingestellten Mindestwert überschreitet. Bei fehlenden notwendigen Messwerten wird der Status als unbekannt angezeigt.

Die Berechnung ist eine vereinfachte Einschätzung des Entfeuchtungspotenzials und keine umfassende Lüftungs-, Schimmel- oder CO₂-Bewertung. Bei großen Temperaturunterschieden ist ein Vergleich der Mischungsverhältnisse bzw. des Taupunkts physikalisch genauer.

## English

Klima Card is a standalone Home Assistant dashboard card for room temperature, relative humidity and optional moisture-based ventilation advice. No additional custom cards or template helpers are required. The visual configuration editor is currently German; the ventilation labels can be customized.

Features include room and humidity icons, custom colors, fixed or smooth humidity color thresholds, configurable indoor humidity threshold, optional absolute humidity readings, transparent backgrounds and configurable borders.

Install via HACS by adding this public repository as a custom **Dashboard** repository, or copy `klima-card.js` into `/config/www/` and register `/local/klima-card.js?v=1.4.1` as a JavaScript module. Add `custom:klima-card` to the dashboard and select your sensors in the editor. See the example above. If you switch from manual installation to HACS, ensure the card's JavaScript is loaded only once.

Ventilation advice concerns moisture reduction using a simplified absolute-humidity comparison; it is not a general indoor-air-quality or CO₂ assessment.

## Compatibility

The card has been used in a real Home Assistant dashboard by its original user. Other Home Assistant versions and HACS installation have not yet been verified. See [CHANGELOG.md](CHANGELOG.md) for version history.
