# Configure Room Temp & Humidity Card

[Deutsch](visual-configuration.de.md) · [Home](../README.md) · [YAML reference](configuration.md)

The card is read-only. You can create one card per room using the same outdoor sensors. No template sensors, additional custom cards or cloud services are required. The screenshots in this guide are local Chromium previews of the actual v1.5.1 editor with simulated HA sensor states and controls, not recordings from a live Home Assistant dashboard. The [gallery](screenshots/README.md) also contains real HA screenshots provided by the author.

## 1. Add the card and choose the indoor sensors

Install the card as described in the [README](../README.md). Edit a dashboard, add **Room Temp & Humidity Card**, and open the configuration editor. Starting with v1.5.3 the only registered type is `custom:ha-room-temp-humidity-card`. Update old dashboard `type` entries and replace the previous JS resource.

![Editor header](screenshots/editor-header.png)

![Room and sensors](screenshots/editor-sensors.png)

| Setting | What to select |
| --- | --- |
| Language | Auto follows HA. Alternatively choose English, German, French, Spanish, Italian, Dutch or Polish. |
| Room name | The name displayed above the humidity bar. Your own text is retained. |
| Indoor temperature | A sensor with a numeric temperature and a supported unit (°C, °F, K). |
| Indoor humidity | A sensor with relative humidity in percent (0–100%). |

Clicking the temperature or humidity bar opens the respective HA entity details. Missing values are shown as unavailable, rather than fabricated. If you only want the two indoor readings, switch off ventilation advice. A minimal example is [basic.yaml](../examples/basic.yaml).

## 2. Configure ventilation advice

![Ventilation recommendation](screenshots/editor-ventilation.png)

Enable **Show ventilation recommendation**, select the outdoor temperature and relative humidity sensors, then set the two independent limits:

| Setting | Default | Meaning |
| --- | --- | --- |
| Indoor humidity threshold | 60% | Below this threshold no moisture-driven ventilation is recommended. Set 0% to always evaluate the moisture comparison. |
| Minimum absolute humidity difference | 0 g/m³ | Recommend ventilation only when indoor absolute humidity exceeds outdoor absolute humidity by more than this value. Set 0.5 to ignore very small differences. |
| Show absolute humidity | Off | Adds the calculated indoor and outdoor g/m³ values below the recommendation. |
| Advice, no-advice and unknown text/colors | Built-in translations and colors | Customize each message and its color independently. |

The card calculates absolute humidity from temperature and relative humidity. No helper sensors are needed. Below the threshold, the result is no moisture-driven ventilation recommendation even when an outdoor sensor is missing. At or above the threshold, missing required data produces an unknown status. Use **Restore default ventilation texts** to remove custom overrides and use the selected language again. This is moisture-related advice only, not a CO₂, mold-risk or health assessment; air exchange may still be necessary. Absolute humidity comparison is an approximation, particularly when temperatures differ greatly.

For example, indoor air at 20 °C / 65% contains roughly 11.2 g/m³ of water vapor, while outdoor air at 5 °C / 30% contains roughly 2.0 g/m³. At a 60% threshold and 0.5 g/m³ minimum difference, ventilation is recommended. At 54% indoor RH, it is not recommended by this moisture rule.

## 3. Choose humidity colors

![Humidity colors and gradient preview](screenshots/editor-humidity-colors.png)

**Fixed levels:** choose the base color below the first threshold, then add or remove thresholds and their colors. The highest reached threshold determines the bar color, regardless of the ordering of entries. Use **Default values** to restore the original levels.

**Smooth gradient:** choose three strictly increasing humidity points, for example 60%, 70% and 80%, with one color per point. The entire filled part of the bar keeps the first color until the start point, interpolates from start to middle to end, and keeps the final color above the end point. Use the simulation slider to preview different values without changing your real sensor. The **Default color points** button restores the original gradient. Humidity colors and ventilation thresholds are independent.

## 4. Set the card appearance

![Appearance](screenshots/editor-appearance.png)

- Text color affects the displayed room name and values; ventilation messages and icons have their own colors.
- Background color and opacity are separate. At 0% the background is transparent, at 100% it is opaque.
- Border color and opacity are independent of background opacity. Width 0 disables the border; radius 0 gives square corners.
- Enable or disable the shadow and review the appearance in the preview. The checkerboard illustrates transparency.
- **Restore default appearance** restores these appearance controls without changing the configured sensors.

The dashboard theme and individual appearance colors are independent. For a light dashboard, choose a dark text color and sufficiently contrasting status colors; for a dark dashboard, choose light text. The same real bathroom readings are shown here with individually configured light and dark appearance:

| Light | Dark |
| --- | --- |
| ![Light mode](screenshots/room-light.webp) | ![Dark mode](screenshots/room-dark.webp) |

## 5. Customize room and humidity icons

![Icons and colors](screenshots/editor-icons.png)

Choose a preset (living room, bedroom, bathroom, kitchen, office and others) or an HA icon such as `mdi:shower`. The humidity icon is configurable separately. Choose a color for each; **Default icons and colors** restores the original icon configuration.

## 6. YAML example with all four sensors

Use the visual editor or paste the following into a manual dashboard card. Replace every `sensor.*` entity ID with one from your installation. This YAML is a dashboard card, not part of `configuration.yaml`.

```yaml
type: custom:ha-room-temp-humidity-card
name: Bathroom
language: auto
temperature_entity: sensor.bathroom_temperature
humidity_entity: sensor.bathroom_humidity
outdoor_temperature_entity: sensor.outdoor_temperature
outdoor_humidity_entity: sensor.outdoor_humidity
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

[More copyable examples](../examples/README.md) cover indoor-only display, fixed colors, gradient colors and light/dark styling. [Configuration reference](configuration.md) lists all supported keys and defaults.

## 7. Troubleshooting

| Problem | Check |
| --- | --- |
| Card not found | Search HACS for Room Temp & Humidity Card; if not listed, add the custom repository as Dashboard. Reload the browser and verify only one `ha-room-temp-humidity-card.js` resource is registered. |
| Missing temperature or humidity | Verify the entity ID, numeric state and unit in HA Developer tools → States. |
| Unknown ventilation status | Above the RH threshold, all four sensor readings must be valid; outdoor relative humidity must be a percentage. |
| Unexpected recommendation | Compare the absolute humidity readings, indoor RH threshold and minimum difference. The bar color does not control the recommendation. |
| Gradient appears unchanged | Check that the selected mode is gradient, that start < middle < end, and that humidity is inside the configured gradient range. |
| Difficult-to-read card | Set text, icon and status colors for the background/theme. Opacity does not dim the text. |
| Custom message does not translate | Explicit overrides are kept; restore the default ventilation texts. Native HA picker labels follow HA itself. |
| Old editor visible | Verify the HACS version, reload the browser and check the version header. Keep the existing resource filename and avoid a duplicate module. |
