//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     stateFor
// Date:         2026-12-23
// Return Value: Object
// Comments:     Look up a Home Assistant entity safely.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function stateFor(oHass, sEntityId)
{
	return sEntityId ? oHass?.states?.[sEntityId] : undefined;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     readTemperature
// Date:         2026-12-23
// Return Value: Object
// Comments:     Read the displayed temperature and convert supported units to Celsius.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function readTemperature(oHass, sEntityId)
{
	const oState = stateFor(oHass, sEntityId);
	const dRaw = number(oState?.state);
	const sUnit = String(oState?.attributes?.unit_of_measurement || '°C');
	if (dRaw === null)
	{
		return { raw: null, celsius: null, unit: sUnit, display: '–' };
	}
	const sNormalizedUnit = sUnit.trim().toUpperCase().replace(/\s/g, '');
	let dCelsius = null;
	if (['°C', 'C', 'CELSIUS'].includes(sNormalizedUnit))
	{
		dCelsius = dRaw;
	}
	else if (['°F', 'F', 'FAHRENHEIT'].includes(sNormalizedUnit))
	{
		dCelsius = (dRaw - 32) * 5 / 9;
	}
	else if (['K', 'KELVIN'].includes(sNormalizedUnit))
	{
		dCelsius = dRaw - 273.15;
	}
	return { raw: dRaw, celsius: dCelsius, unit: sUnit, display: `${oState.state} ${sUnit}` };
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     readHumidity
// Date:         2026-12-23
// Return Value: Object
// Comments:     Read the displayed humidity and validate the relative percentage for calculations.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function readHumidity(oHass, sEntityId)
{
	const oState = stateFor(oHass, sEntityId);
	const dRaw = number(oState?.state);
	const sUnit = String(oState?.attributes?.unit_of_measurement || '%');
	const dPercent = dRaw !== null && dRaw >= 0 && dRaw <= 100 && sUnit.trim() === '%' ? dRaw : null;
	return { raw: dRaw, percent: dPercent, unit: sUnit, display: dRaw === null ? `– ${sUnit}` : `${dRaw.toFixed(1)} ${sUnit}` };
}
