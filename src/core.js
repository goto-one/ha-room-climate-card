//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     configType
// Date:         2026-12-23
// Return Value: string
// Comments:     Normalize the configured type while retaining the legacy card alias.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Keep the historical script filename, configuration keys and CSS variables for compatibility.
const configType = (sType) => sType === `custom:${LEGACY_CARD_TYPE}` ? `custom:${LEGACY_CARD_TYPE}` : `custom:${CARD_TYPE}`;

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     cloneLevels
// Date:         2026-12-23
// Return Value: Array
// Comments:     Copy threshold objects before sorting or editing them.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const cloneLevels = (aLevels) => aLevels.map((oLevel) => ({ ...oLevel }));

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     number
// Date:         2026-12-23
// Return Value: number | null
// Comments:     Convert an entity or input value to a finite number; reject missing values.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const number = (vValue) =>
{
	if (vValue === null || vValue === undefined || typeof vValue === 'boolean' || String(vValue).trim() === '')
	{
		return null;
	}
	const dNumber = Number(vValue);
	return Number.isFinite(dNumber) ? dNumber : null;
};

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     clamp
// Date:         2026-12-23
// Return Value: number
// Comments:     Limit a numeric value to the inclusive interval.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const clamp = (dValue, dMinimum, dMaximum) => Math.max(dMinimum, Math.min(dMaximum, dValue));

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     validColor
// Date:         2026-12-23
// Return Value: string
// Comments:     Keep CSS colors supported by the browser or use the supplied fallback.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const validColor = (vValue, sFallback) => typeof vValue === 'string' && CSS.supports('color', vValue) ? vValue : sFallback;

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     validIcon
// Date:         2026-12-23
// Return Value: string
// Comments:     Validate the Home Assistant icon identifier.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const validIcon = (vValue, sFallback) => typeof vValue === 'string' && /^[a-z][a-z0-9_-]*:[a-z0-9][a-z0-9_-]*$/i.test(vValue.trim()) ? vValue.trim() : sFallback;

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     hexColor
// Date:         2026-12-23
// Return Value: string
// Comments:     Normalize a six-digit RGB color used by HTML color inputs.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const hexColor = (vValue, sFallback) => typeof vValue === 'string' && /^#[0-9a-f]{6}$/i.test(vValue.trim()) ? vValue.trim().toLowerCase() : sFallback;
