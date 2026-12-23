//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     normalizeLanguage
// Date:         2026-12-23
// Return Value: string
// Comments:     Resolve a regional locale to a supported language, defaulting to English.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function normalizeLanguage(vLanguage)
{
	const sBaseLanguage = String(vLanguage ?? '').trim().toLowerCase().split(/[-_]/)[0];
	return LANGUAGES.includes(sBaseLanguage) ? sBaseLanguage : 'en';
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     resolveLanguage
// Date:         2026-12-23
// Return Value: string
// Comments:     Choose the per-card language or follow Home Assistant.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function resolveLanguage(oConfig, oHass)
{
	const sSelectedLanguage = String(oConfig?.language ?? 'auto').trim().toLowerCase();
	return sSelectedLanguage && sSelectedLanguage !== 'auto' ? normalizeLanguage(sSelectedLanguage) : normalizeLanguage(oHass?.language || oHass?.locale?.language || 'en');
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     translate
// Date:         2026-12-23
// Return Value: string
// Comments:     Look up the requested message and substitute named placeholders.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function translate(sLanguage, sKey, oVariables = {})
{
	const iLanguage = LANGUAGES.indexOf(sLanguage);
	const aVariants = Object.prototype.hasOwnProperty.call(TRANSLATIONS, sKey) ? TRANSLATIONS[sKey] : undefined;
	const sText = sLanguage === 'de' ? sKey : (aVariants?.[iLanguage - 1] ?? aVariants?.[0] ?? sKey);
	return sText.replace(/\{(\w+)\}/g, (sToken, sVariable) => Object.prototype.hasOwnProperty.call(oVariables, sVariable) ? String(oVariables[sVariable]) : sToken);
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     localizedValue
// Date:         2026-12-23
// Return Value: string
// Comments:     Translate default text only; preserve explicit user input.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
function localizedValue(oRawConfig, sKey, sLanguage)
{
	// Never translate explicit user-entered names or status text, including an empty string.
	return oRawConfig?.[sKey] == null ? translate(sLanguage, DEFAULTS[sKey]) : String(oRawConfig[sKey]);
}

//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Function:     captureTranslations
// Date:         2026-12-23
// Return Value: Array
// Comments:     Record static text and attributes so language changes keep editor controls intact.
//+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// Capture original static strings once. Updating language does not replace controls or input values.
function captureTranslations(oRoot)
{
	const aEntries = [];
	const fnKnown = sKey => Object.prototype.hasOwnProperty.call(TRANSLATIONS, sKey);
	const oWalker = document.createTreeWalker(oRoot, NodeFilter.SHOW_TEXT);
	while (oWalker.nextNode())
	{
		const oNode = oWalker.currentNode;
		const sOriginalText = oNode.nodeValue;
		const sKey = sOriginalText.trim();
		if (oNode.parentElement?.tagName === 'STYLE' || !fnKnown(sKey))
		{
			continue;
		}
		aEntries.push(sLanguage =>
		{
			oNode.nodeValue = sOriginalText.replace(sKey, () => translate(sLanguage, sKey));
		});
	}
	for (const oElement of oRoot.querySelectorAll('[data-label],[placeholder],[aria-label],[title]'))
	{
		for (const sAttribute of ['data-label', 'placeholder', 'aria-label', 'title'])
		{
			const sKey = oElement.getAttribute(sAttribute);
			if (sKey && fnKnown(sKey))
			{
				aEntries.push(sLanguage => oElement.setAttribute(sAttribute, translate(sLanguage, sKey)));
			}
		}
	}
	return aEntries;
}
