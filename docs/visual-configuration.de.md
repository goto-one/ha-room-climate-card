# Room Temp & Humidity Card einrichten

[English](visual-configuration.md) · [Startseite](../README.md) · [YAML-Referenz](configuration.md)

Die Card liest ausschließlich vorhandene HA-Entitäten. Für jeden Raum kann eine eigene Karte mit denselben Außensensoren angelegt werden. Zusätzliche Template-Helfer, Custom Cards oder Cloud-Dienste sind nicht notwendig. Die Editor-Bilder dieser Anleitung zeigen den tatsächlichen Code der v1.5.1 in einer lokalen Chromium-Testumgebung mit simulierten HA-Sensoren und Auswahldialogen. Echte HA-Bilder des Autors befinden sich ebenfalls in der [Galerie](screenshots/README.md).

## 1. Karte hinzufügen und Innensensoren wählen

Die Installation ist in der [README](../README.md) beschrieben. Dashboard bearbeiten, **Room Temp & Humidity Card** hinzufügen und den Editor öffnen. Ab v1.5.3 ist ausschließlich `custom:ha-room-temp-humidity-card` gültig; bisherige Karten müssen ihren `type`-Eintrag einmalig ändern. Auch die JS-Ressource hat einen neuen Dateinamen.

![Kopfzeile des Editors](screenshots/editor-header.png)

![Raum und Sensoren](screenshots/editor-sensors.png)

| Einstellung | Bedeutung |
| --- | --- |
| Sprache | Automatisch übernimmt die HA-Sprache. Alternativ Deutsch, Englisch, Französisch, Spanisch, Italienisch, Niederländisch oder Polnisch auswählen. |
| Raumname | Eigene Bezeichnung oberhalb des Balkens. Individuelle Texte bleiben unverändert. |
| Temperatur innen | Numerischer Sensor mit unterstützter Einheit (°C, °F, K). |
| Luftfeuchtigkeit innen | Sensor für relative Feuchte in Prozent (0–100%). |

Antippen der Temperatur oder des Feuchtebalkens öffnet die jeweiligen HA-Entitätsdetails. Fehlende Werte werden nicht erfunden. Wer nur Temperatur und Feuchte sehen möchte, deaktiviert die Lüftungsempfehlung. Dazu passt das Beispiel [basic.yaml](../examples/basic.yaml).

## 2. Lüftungsempfehlung konfigurieren

![Lüftungsempfehlung](screenshots/editor-ventilation.png)

**Lüftungsempfehlung anzeigen** aktivieren und Außentemperatur sowie relative Außenluftfeuchte auswählen. Zwei unabhängig einstellbare Grenzen bestimmen die Empfehlung:

| Einstellung | Standard | Bedeutung |
| --- | --- | --- |
| Schwellwert der Raumluftfeuchtigkeit | 60 % | Unterhalb der Schwelle wird keine feuchtebedingte Lüftung empfohlen. Bei 0 % wird der Feuchtevergleich immer ausgewertet. |
| Mindestdifferenz der absoluten Feuchte | 0 g/m³ | Lüften wird empfohlen, wenn die absolute Feuchte innen diejenige außen um mehr als diesen Wert übersteigt. Mit 0,5 werden sehr kleine Unterschiede ignoriert. |
| Absolute Feuchte anzeigen | Aus | Ergänzt die berechneten Innen- und Außenwerte in g/m³. |
| Texte und Farben für empfohlen, nicht notwendig und unbekannt | Übersetzte Standardtexte und Farben | Jeder Status ist individuell einstellbar. |

Die Card berechnet die absolute Feuchte aus Temperatur und relativer Luftfeuchtigkeit. Separate Helfer sind nicht erforderlich. Unterhalb der Feuchteschwelle ist die Empfehlung auch dann „Lüften nicht notwendig“, wenn ein Außensensor fehlt. Ab der Schwelle führen fehlende erforderliche Werte zu „Status unbekannt“. **Standard-Lüftungstexte wiederherstellen** entfernt eigene Textvorgaben und aktiviert die Übersetzungen der ausgewählten Sprache.

Beispiel: Innenluft bei 20 °C und 65 % enthält ungefähr 11,2 g/m³ Wasserdampf, Außenluft bei 5 °C und 30 % ungefähr 2,0 g/m³. Mit einer Raumfeuchteschwelle von 60 % und 0,5 g/m³ Mindestdifferenz wird Lüften empfohlen. Bei 54 % Raumfeuchte greift hingegen die Schwellwertregel. Die Empfehlung bewertet lediglich das Entfeuchtungspotenzial, nicht CO₂, Schimmelrisiko oder den allgemeinen Frischluftbedarf. Der Vergleich der absoluten Feuchte ist insbesondere bei großen Temperaturunterschieden eine Näherung.

## 3. Farbbewertung der Luftfeuchtigkeit

![Feuchtefarben und Farbverlauf](screenshots/editor-humidity-colors.png)

**Feste Bewertungsstufen:** Grundfarbe für Werte unterhalb der ersten Stufe festlegen, anschließend Grenzwerte und Farben hinzufügen oder entfernen. Die höchste erreichte Grenze gilt, unabhängig von der Reihenfolge. **Standardwerte** stellt die ursprünglichen Stufen wieder her.

**Fließender Farbwechsel:** Drei aufsteigende Farbpunkte wählen, beispielsweise 60 %, 70 % und 80 %. Bis zum Startwert bleibt die Startfarbe gleich. Zwischen den Punkten wird die Farbe des gesamten gefüllten Balkens stufenlos gemischt. Oberhalb des Endwerts bleibt die Endfarbe erhalten. Der Vorschau-Schieberegler simuliert unterschiedliche Feuchtewerte, ohne den realen Sensor zu verändern. **Standard-Farbpunkte** setzt die ursprünglichen Punkte zurück. Die Farbbewertung beeinflusst die Lüftungsempfehlung nicht.

## 4. Hintergrund, Rahmen und Textgestaltung

![Darstellung](screenshots/editor-appearance.png)

- Die Textfarbe bestimmt den Raumnamen und die Messwerte. Icons und Lüftungstexte besitzen eigene Farben.
- Hintergrundfarbe und Deckkraft werden unabhängig eingestellt. 0 % ist vollständig transparent, 100 % vollständig deckend.
- Rahmenfarbe und Deckkraft lassen sich separat einstellen. Rahmenbreite 0 blendet den Rahmen aus; Eckenradius 0 ergibt eine eckige Karte.
- Schatten ein- oder ausschalten. Das Schachbrettmuster in der Vorschau verdeutlicht die Transparenz.
- **Standarddarstellung wiederherstellen** setzt diese Gestaltungseinstellungen zurück, ohne die Sensorzuordnungen zu verändern.

Das HA-Theme und individuell gesetzte Farben sind unabhängig. Für eine helle Darstellung eine dunkle Textfarbe und ausreichend kontrastreiche Statusfarben wählen. Die beiden Originalbilder zeigen dieselben realen Messwerte im Hell- und Dunkelmodus:

| Hell | Dunkel |
| --- | --- |
| ![Heller Modus](screenshots/room-light.webp) | ![Dunkler Modus](screenshots/room-dark.webp) |

## 5. Raum- und Feuchtigkeitsicons

![Icons und Farben](screenshots/editor-icons.png)

Ein passendes Raum-Icon aus den Vorschlägen auswählen (Wohnen, Bad, Küche, Büro usw.) oder ein beliebiges HA-Icon wie `mdi:shower` verwenden. Das Feuchtigkeitsicon und dessen Farbe sind separat einstellbar. **Standard-Icons und Farben** setzt die Icon-Einstellungen zurück.

## 6. Vollständiges YAML-Beispiel mit vier Sensoren

In eine manuelle Dashboard-Karte einfügen oder die gleichen Werte im visuellen Editor einstellen. Alle `sensor.*`-IDs durch vorhandene Entitäten ersetzen. Dieses YAML gehört nicht in die `configuration.yaml`.

```yaml
type: custom:ha-room-temp-humidity-card
name: Bad
language: de
temperature_entity: sensor.bad_temperatur
humidity_entity: sensor.bad_luftfeuchtigkeit
outdoor_temperature_entity: sensor.aussen_temperatur
outdoor_humidity_entity: sensor.aussen_luftfeuchtigkeit
room_icon: mdi:shower
show_ventilation: true
show_absolute_humidity: true
minimum_indoor_humidity: 60
minimum_difference: 0.5
humidity_color_mode: gradient
humidity_gradient_start: 60
humidity_gradient_middle: 70
humidity_gradient_end: 80
```

[Weitere vollständige Beispiele](../examples/README.md) zeigen eine reine Innenraumkarte, Lüftungsempfehlungen, feste Stufen, Farbverläufe und helle/dunkle Gestaltung. Alle Konfigurationsschlüssel und Standardwerte stehen in der [YAML-Referenz](configuration.md).

## 7. Fehlerbehebung

| Problem | Lösung |
| --- | --- |
| Karte fehlt | In HACS nach Room Temp & Humidity Card suchen; falls nicht gelistet, das benutzerdefinierte Repository als Dashboard hinzufügen. Browser neu laden und prüfen, ob `ha-room-temp-humidity-card.js` genau einmal als Ressource registriert ist. |
| Temperatur oder Luftfeuchte fehlt | Entitäts-ID, numerischen Zustand und Einheit unter Entwicklerwerkzeuge → Zustände prüfen. |
| Lüftungsstatus unbekannt | Ab der Raumfeuchteschwelle müssen alle vier Sensorwerte gültig sein; relative Luftfeuchte in Prozent. |
| Unerwartete Lüftungsempfehlung | Absolute Feuchte innen/außen, Schwelle und Mindestdifferenz vergleichen. Die Balkenfarbe steuert die Empfehlung nicht. |
| Kein Farbverlauf sichtbar | Farbmodus und aufsteigende Grenzwerte prüfen. Unterhalb des Startwerts bleibt die Farbe konstant. |
| Schlechte Lesbarkeit | Text-, Icon- und Statusfarben auf den Hintergrund abstimmen. Deckkraft ändert die Textfarbe nicht. |
| Lüftungstext wird nicht übersetzt | Eigene Texte bleiben erhalten. Standard-Lüftungstexte wiederherstellen; native HA-Auswahldialoge folgen weiterhin der HA-Sprache. |
| Alter Editor nach Update | HACS-Version prüfen und Browser neu laden. Keine zweite Ressource anlegen. |
