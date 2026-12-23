import { chapterPath, localeVerseHubPath, versePath } from './urls';
import { formatReference, localeReference } from './refs';
import { hubPath } from '../i18n/navigation';
import type { Locale } from '../i18n/locales';
import { listVerseBriefs } from '../verse-briefs';

export type Citation = { label: string; href: string };

/**
 * Where each cited reference leads, worked out on the server so the book tables
 * stay out of the browser.
 *
 * English sends a single verse to its comparison page, which exists for every
 * verse. The other languages have a verse page only where one is written, so the
 * rest open in that language's reader. With no translation loaded there is no
 * reader to link to, and the versions list is the way forward.
 */
export async function citationLinks(
	usfms: readonly string[],
	locale: Locale,
	readerSlug: string,
): Promise<Record<string, Citation>> {
	const written = locale.prefix
		? new Set((await listVerseBriefs(locale)).map(({ data }) => data.usfm))
		: null;
	const href = (usfm: string): string | null => {
		const [book, chapter, verse] = usfm.split('.');
		if (!book || !chapter) return null;
		const single = Boolean(verse) && !verse!.includes('-');
		if (single && (!written || written.has(usfm))) return localeVerseHubPath(usfm, locale);
		if (!readerSlug) return null;
		return written && single
			? versePath(readerSlug, book, chapter, verse!, locale)
			: chapterPath(readerSlug, book, chapter, locale);
	};
	return Object.fromEntries(
		[...new Set(usfms)].map((usfm) => [
			usfm,
			{
				label: locale.prefix ? localeReference(locale, usfm) : formatReference(usfm),
				href: href(usfm) ?? hubPath(locale.code, '/versions'),
			},
		]),
	);
}
