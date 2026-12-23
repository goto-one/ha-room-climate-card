//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     gradientPositionKey
// Date:         2026-12-23
// Return Value: string
// Comments:     Return the configuration key for a gradient threshold.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const gradientPositionKey = (sPoint) => `humidity_gradient_${sPoint}`;

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     gradientColorKey
// Date:         2026-12-23
// Return Value: string
// Comments:     Return the configuration key for a gradient color.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const gradientColorKey = (sPoint) => `humidity_gradient_${sPoint}_color`;

const GRADIENT_KEYS = GRADIENT_POINTS.flatMap(sPoint => [gradientPositionKey(sPoint), gradientColorKey(sPoint)]);

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     gradientStops
// Date:         2026-12-23
// Return Value: Array
// Comments:     Collect the three configured gradient stops in order.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function gradientStops(oConfig)
{
	return GRADIENT_POINTS.map(sPoint => ({ from: oConfig[gradientPositionKey(sPoint)], color: oConfig[gradientColorKey(sPoint)] }));
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     blendHex
// Date:         2026-12-23
// Return Value: string
// Comments:     Interpolate the RGB channels between two colors.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function blendHex(sStartColor, sEndColor, dFraction)
{
	const aChannels = [1, 3, 5].map(iOffset => Math.round(parseInt(sStartColor.slice(iOffset, iOffset + 2), 16) * (1 - dFraction) + parseInt(sEndColor.slice(iOffset, iOffset + 2), 16) * dFraction));
	return '#' + aChannels.map(iChannel => iChannel.toString(16).padStart(2, '0')).join('');
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     gradientColor
// Date:         2026-12-23
// Return Value: string
// Comments:     Use the outer colors outside the configured range and blend between stops.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function gradientColor(dHumidity, oConfig)
{
	const [oStart, oMiddle, oEnd] = gradientStops(oConfig);
	if (dHumidity <= oStart.from)
	{
		return oStart.color;
	}
	if (dHumidity >= oEnd.from)
	{
		return oEnd.color;
	}
	if (dHumidity <= oMiddle.from)
	{
		return blendHex(oStart.color, oMiddle.color, (dHumidity - oStart.from) / (oMiddle.from - oStart.from));
	}
	return blendHex(oMiddle.color, oEnd.color, (dHumidity - oMiddle.from) / (oEnd.from - oMiddle.from));
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     humidityColor
// Date:         2026-12-23
// Return Value: string
// Comments:     Resolve the humidity bar color using fixed thresholds or a three-point gradient.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function humidityColor(dHumidity, oConfig)
{
	let sColor = validColor(oConfig.humidity_base_color, DEFAULTS.humidity_base_color);
	if (dHumidity === null)
	{
		return 'transparent';
	}
	if (oConfig.humidity_color_mode === 'gradient')
	{
		return gradientColor(dHumidity, oConfig);
	}
	const aLevels = [...oConfig.humidity_levels].sort((oFirstLevel, oSecondLevel) => oFirstLevel.from - oSecondLevel.from);
	for (const oLevel of aLevels)
	{
		if (dHumidity >= oLevel.from)
		{
			sColor = oLevel.color;
		}
	}
	return sColor;
}
