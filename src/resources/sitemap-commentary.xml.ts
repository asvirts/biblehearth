import type { ResourceHandler } from '../lib/page/types';
import { urlsetXmlWithLastmod, xmlResponse, type SitemapAlternate } from '../lib/sitemap';
import { CANON_ORDER } from '../lib/bible/chapters';
import { hasBook } from '../lib/bible/books';
import { LOCALES, type Locale } from '../lib/i18n/locales';
import { briefedChapters, bookStudyPath, chapterStudyPath } from '../lib/commentary';

function buildAlternates(
	locales: readonly Locale[],
	pathFor: (locale: Locale) => string,
): SitemapAlternate[] | undefined {
	if (locales.length <= 1) return undefined;
	const entries: SitemapAlternate[] = locales.map((locale) => ({
		hreflang: locale.htmlLang,
		href: pathFor(locale),
	}));
	const english = locales.find((locale) => !locale.prefix);
	if (english) {
		entries.push({ hreflang: 'x-default', href: pathFor(english) });
	}
	return entries;
}

/**
 * Briefed book pages and briefed chapters only, in every locale that has them.
 *
 * Unbriefed chapters AND books with zero original briefs render `noindex`
 * across all locales (including English) so the sitemap submits only URLs that
 * carry original BibleHearth writing. Multi-lingual books and chapters carry
 * reciprocal `<xhtml:link rel="alternate" hreflang="...">` annotations.
 */
export const GET: ResourceHandler = async ({ request, site }) => {
	const perLocale = await Promise.all(
		LOCALES.map(async (locale) => ({
			locale,
			briefed: await briefedChapters(locale),
		})),
	);

	// Track which locales have original briefs for each book and chapter so
	// multi-lingual entries emit reciprocal xhtml:link hreflang alternates.
	const bookLocales = new Map<string, Locale[]>();
	const chapterLocales = new Map<string, Locale[]>();

	for (const { locale, briefed } of perLocale) {
		if (briefed.length === 0) continue;
		const seenBooks = new Set<string>();
		for (const chapter of briefed) {
			const [book = ''] = chapter.usfm.split('.');
			if (book && hasBook(locale, book) && !seenBooks.has(book)) {
				seenBooks.add(book);
				bookLocales.set(book, [...(bookLocales.get(book) ?? []), locale]);
			}
			chapterLocales.set(chapter.usfm, [...(chapterLocales.get(chapter.usfm) ?? []), locale]);
		}
	}

	const entries = perLocale.flatMap(({ locale, briefed }) => {
		if (briefed.length === 0) {
			return [];
		}

		const briefedBooks = new Map<string, Date>();
		for (const chapter of briefed) {
			const book = chapter.usfm.split('.')[0] ?? '';
			const current = briefedBooks.get(book);
			if (!current || chapter.reviewedAt > current) {
				briefedBooks.set(book, chapter.reviewedAt);
			}
		}

		const books = CANON_ORDER.filter((book) => briefedBooks.has(book));

		return [
			...books
				.filter((book) => hasBook(locale, book))
				.map((book) => ({
					path: bookStudyPath(book, locale),
					lastmod: briefedBooks.get(book),
					alternates: buildAlternates(bookLocales.get(book) ?? [], (loc) =>
						bookStudyPath(book, loc),
					),
				})),
			...briefed.map((chapter) => {
				const [book = '', number = '1'] = chapter.usfm.split('.');
				return {
					path: chapterStudyPath(book, number, locale),
					lastmod: chapter.reviewedAt,
					alternates: buildAlternates(chapterLocales.get(chapter.usfm) ?? [], (loc) =>
						chapterStudyPath(book, number, loc),
					),
				};
			}),
		];
	});

	return xmlResponse(urlsetXmlWithLastmod(site, entries), request);
};
