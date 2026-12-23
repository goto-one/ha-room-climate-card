//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     configWithDefaults
// Date:         2026-12-23
// Return Value: Object
// Comments:     Normalize incoming configuration without mutating saved values or legacy keys.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function configWithDefaults(oInputConfig = {})
{
	const oConfig = { ...DEFAULTS, ...oInputConfig };
	// Preserve all v1.0.0 icon colors; room_icon_color wins when explicitly set.
	oConfig.room_icon_color = validColor(oInputConfig.room_icon_color ?? oInputConfig.temperature_icon_color, DEFAULTS.room_icon_color);
	oConfig.humidity_icon_color = validColor(oConfig.humidity_icon_color, DEFAULTS.humidity_icon_color);
	oConfig.room_icon = validIcon(oConfig.room_icon, DEFAULTS.room_icon);
	oConfig.humidity_icon = validIcon(oConfig.humidity_icon, DEFAULTS.humidity_icon);
	for (const sKey of ['background_color', 'border_color'])
	{
		oConfig[sKey] = hexColor(oConfig[sKey], DEFAULTS[sKey]);
	}
	for (const [sKey, [dMinimum, dMaximum]] of Object.entries(APPEARANCE_NUMBERS))
	{
		const dValue = number(oConfig[sKey]);
		oConfig[sKey] = dValue === null ? DEFAULTS[sKey] : clamp(Math.round(dValue), dMinimum, dMaximum);
	}
	oConfig.show_shadow = typeof oConfig.show_shadow === 'boolean' ? oConfig.show_shadow : DEFAULTS.show_shadow;
	oConfig.humidity_levels = Array.isArray(oInputConfig.humidity_levels)
		? oInputConfig.humidity_levels.flatMap((oLevel) =>
		{
			const dThreshold = number(oLevel?.from);
			if (dThreshold === null || dThreshold < 0 || dThreshold > 100)
			{
				return [];
			}
			return [{ from: dThreshold, color: validColor(oLevel?.color, DEFAULTS.humidity_base_color) }];
		})
		: cloneLevels(DEFAULT_LEVELS);
	oConfig.humidity_color_mode = oConfig.humidity_color_mode === 'gradient' ? 'gradient' : 'steps';
	for (const sPoint of GRADIENT_POINTS)
	{
		const sPositionKey = gradientPositionKey(sPoint);
		const sColorKey = gradientColorKey(sPoint);
		const dValue = number(oConfig[sPositionKey]);
		oConfig[sPositionKey] = dValue === null ? DEFAULTS[sPositionKey] : clamp(Math.round(dValue * 10) / 10, 0, 100);
		oConfig[sColorKey] = hexColor(oConfig[sColorKey], DEFAULTS[sColorKey]);
	}
	const aStops = gradientStops(oConfig);
	if (!(aStops[0].from < aStops[1].from && aStops[1].from < aStops[2].from))
	{
		for (const sPoint of GRADIENT_POINTS)
		{
			oConfig[gradientPositionKey(sPoint)] = DEFAULTS[gradientPositionKey(sPoint)];
		}
	}
	const dDifference = number(oConfig.minimum_difference);
	oConfig.minimum_difference = dDifference === null ? 0 : Math.max(0, dDifference);
	const dMinimumHumidity = number(oConfig.minimum_indoor_humidity);
	oConfig.minimum_indoor_humidity = dMinimumHumidity === null ? DEFAULTS.minimum_indoor_humidity : clamp(dMinimumHumidity, 0, 100);
	return oConfig;
}
