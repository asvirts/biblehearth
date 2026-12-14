import { localeForCode, localePath, splitLocalePath } from './locales';

/** Only these exact locales have editorial navigation as well as a reader. */
export const LOCALIZED_STUDY_LANGUAGES = ['pt', 'es'] as const;
export const STUDY_LANGUAGES = ['en', ...LOCALIZED_STUDY_LANGUAGES] as const;
export const LANGUAGE_NAMES = { en: 'English', pt: 'Português', es: 'Español' };
export const HUB_PATHS = ['/', '/study', '/topics', '/answers', '/versions'] as const;
export type HubPath = (typeof HUB_PATHS)[number];

export function hasLocalizedHubs(lang: string): lang is (typeof LOCALIZED_STUDY_LANGUAGES)[number] {
	return LOCALIZED_STUDY_LANGUAGES.some((code) => code === lang);
}

export function isHubPath(path: string): path is HubPath {
	return HUB_PATHS.some((hub) => hub === path);
}

export function hubPath(lang: string, path: HubPath = '/'): string {
	return hasLocalizedHubs(lang) ? localePath(localeForCode(lang)!, path) : path;
}

export function hubAlternates(canonical?: string) {
	if (!canonical) return [];
	const { locale, rest } = splitLocalePath(canonical);
	if ((locale.prefix && !hasLocalizedHubs(locale.code)) || !isHubPath(rest)) return [];
	return STUDY_LANGUAGES.map((hreflang) => ({ hreflang, href: hubPath(hreflang, rest) }));
}

export function questionId(index: number) {
	return `question-${index + 1}`;
}
