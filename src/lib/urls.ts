import { SITE_ORIGIN } from '../../site.config.mjs';
import { bookSlugFromUsfm } from './bible/usfm';
import { DEFAULT_LOCALE, localePath, type Locale } from './i18n/locales';

/**
 * Browser-safe URL helpers that do NOT import the 57-locale book slug tables.
 * Server modules needing localized book slugs should import from `src/lib/bible/urls.ts`.
 */

export function versionPath(versionSlug: string, locale: Locale = DEFAULT_LOCALE): string {
	return localePath(locale, `/bible/${versionSlug}`);
}

export function englishBookPath(versionSlug: string, bookUsfm: string): string {
	return `/bible/${versionSlug}/${bookSlugFromUsfm(bookUsfm)}`;
}

export function englishChapterPath(
	versionSlug: string,
	bookUsfm: string,
	chapterId: string | number,
): string {
	return `/bible/${versionSlug}/${bookSlugFromUsfm(bookUsfm)}/${chapterId}`;
}

export function englishVersePath(
	versionSlug: string,
	bookUsfm: string,
	chapterId: string | number,
	verseId: string | number,
): string {
	return `/bible/${versionSlug}/${bookSlugFromUsfm(bookUsfm)}/${chapterId}/${verseId}`;
}

/**
 * The version-agnostic verse hub for a citation: `PHP.4.6-7` → `/verse/philippians/4/6`.
 */
export function verseHubPath(usfm: string): string | null {
	const [book, chapter, verse] = usfm.split('.');
	const first = verse?.split('-')[0];
	if (!book || !chapter || !first) {
		return null;
	}
	return `/verse/${bookSlugFromUsfm(book)}/${chapter}/${first}`;
}

const FALLBACK_ORIGIN = SITE_ORIGIN;

export function siteOrigin(site?: URL): string {
	return (site ?? new URL(FALLBACK_ORIGIN)).origin;
}

export function normalizePath(path: string): string {
	const url = /^https?:\/\//i.test(path) ? new URL(path) : new URL(path, FALLBACK_ORIGIN);
	let pathname = url.pathname;
	if (pathname.length > 1 && pathname.endsWith('/')) {
		pathname = pathname.slice(0, -1);
	}
	return pathname || '/';
}

export function absoluteUrl(site: URL | undefined, path: string): string {
	const origin = siteOrigin(site);
	const pathname = normalizePath(path);
	if (pathname === '/') {
		return `${origin}/`;
	}
	return `${origin}${encodedPath(pathname)}`;
}

export function absoluteMediaUrl(site: URL | undefined, path: string): string {
	if (/^https?:\/\//i.test(path)) {
		return path;
	}
	return new URL(path, `${siteOrigin(site)}/`).href;
}

export function encodedPath(path: string): string {
	return new URL(path, FALLBACK_ORIGIN).pathname;
}

export function truncate(text: string, max = 155): string {
	const collapsed = text.replace(/\s+/g, ' ').trim();
	if (collapsed.length <= max) {
		return collapsed;
	}
	return `${collapsed.slice(0, max - 1).trimEnd()}…`;
}
