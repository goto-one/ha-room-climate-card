//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     rgba
// Date:         2026-12-23
// Return Value: string
// Comments:     Convert a six-digit RGB color and percentage opacity to CSS.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function rgba(sHexColor, dOpacity)
{
	const aChannels = [1, 3, 5].map(iOffset => parseInt(sHexColor.slice(iOffset, iOffset + 2), 16));
	return `rgba(${aChannels.join(', ')}, ${dOpacity / 100})`;
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     applyAppearance
// Date:         2026-12-23
// Return Value: void
// Comments:     Apply background, border, radius and shadow using the existing CSS variables.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function applyAppearance(oElement, oConfig)
{
	oElement.style.setProperty('--klima-background', rgba(oConfig.background_color, oConfig.background_opacity));
	oElement.style.setProperty('--klima-border-color', rgba(oConfig.border_color, oConfig.border_opacity));
	oElement.style.setProperty('--klima-border-width', `${oConfig.border_width}px`);
	oElement.style.setProperty('--klima-radius', `${oConfig.border_radius}px`);
	oElement.style.setProperty('--klima-shadow', oConfig.show_shadow ? '0 0 5px black' : 'none');
}
