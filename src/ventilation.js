//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     absoluteHumidity
// Date:         2026-12-23
// Return Value: number | null
// Comments:     Calculate absolute humidity in grams per cubic meter using the existing Magnus approximation.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Magnus approximation. RH is in percent, T in Celsius, result in g/m³.
function absoluteHumidity(dCelsius, dRelativeHumidity)
{
	if (dCelsius === null || dRelativeHumidity === null || !Number.isFinite(dCelsius) || !Number.isFinite(dRelativeHumidity) || dCelsius < -80 || dCelsius > 80 || dRelativeHumidity < 0 || dRelativeHumidity > 100)
	{
		return null;
	}
	const dSaturationPressure = 6.112 * Math.exp((17.62 * dCelsius) / (243.12 + dCelsius));
	return 216.7 * dSaturationPressure * (dRelativeHumidity / 100) / (273.15 + dCelsius);
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     getVentilation
// Date:         2026-12-23
// Return Value: string
// Comments:     Evaluate the relative humidity threshold and indoor/outdoor absolute humidity difference.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function getVentilation(dRelativeHumidity, dIndoorAbsoluteHumidity, dOutdoorAbsoluteHumidity, oConfig)
{
	if (dRelativeHumidity === null)
	{
		return 'unknown';
	}
	// Below the user-defined RH threshold, no humidity-driven ventilation is needed.
	if (dRelativeHumidity < oConfig.minimum_indoor_humidity)
	{
		return 'no';
	}
	if (dIndoorAbsoluteHumidity === null || dOutdoorAbsoluteHumidity === null)
	{
		return 'unknown';
	}
	return dIndoorAbsoluteHumidity - dOutdoorAbsoluteHumidity > oConfig.minimum_difference ? 'yes' : 'no';
}
