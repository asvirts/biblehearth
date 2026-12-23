/** Pick a counted noun's form. Russian, Polish and Romanian need three. */
export function counted(
	lang: string,
	count: number,
	forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string },
): string {
	return `${count} ${forms[new Intl.PluralRules(lang).select(count)] ?? forms.other}`;
}
