import { hasLocalizedHubs } from '../../lib/i18n/navigation';
import { chapterCount, isCanonicalBook } from '../../lib/bible/chapters';
import {
	bookName as localeBookName,
	hasBook,
	isCanonicalLocaleBookSlug,
	usfmFromLocaleBookSlug,
} from '../../lib/bible/books';
import { displayChapterNumber } from '../../lib/bible/psalms';
import { encodedPath } from '../../lib/bible/urls';
import {
	bookBriefLocales,
	bookStudyPath,
	chapterBriefIndex,
	chapterStudyPath,
	externalStudyLinks,
	loadBookOverviews,
	type BookOverview,
} from '../../lib/commentary';
import { READER_CACHE_CONTROL, setCacheControl } from '../../lib/http';
import { strings } from '../../lib/i18n/strings';
import type { PageContext } from '../../lib/page/types';

/** Loads the StudyBook view once on the server. */
export async function loadStudyBook(context: PageContext) {
	const locale = context.locals.locale;
	const t = strings(locale);

	const bookSlug = context.params.book;
	if (!bookSlug) {
		return context.notFound();
	}

	const bookUsfm = usfmFromLocaleBookSlug(locale, bookSlug);
	if (!bookUsfm || !isCanonicalBook(bookUsfm) || !hasBook(locale, bookUsfm)) {
		return context.notFound();
	}

	if (!isCanonicalLocaleBookSlug(locale, bookSlug, bookUsfm)) {
		return context.redirect(encodedPath(bookStudyPath(bookUsfm, locale)), 301);
	}

	const bookName = localeBookName(locale, bookUsfm);
	const total = chapterCount(bookUsfm);
	const canonicalPath = bookStudyPath(bookUsfm, locale);

	let overviews: BookOverview[] = [];
	try {
		overviews = locale.prefix ? [] : await loadBookOverviews(bookUsfm);
	} catch {
		overviews = [];
	}

	setCacheControl(context.response, READER_CACHE_CONTROL);

	const briefs = await chapterBriefIndex(locale);
	const rawChapters = Array.from({ length: total }, (_, index) => {
		const id = String(index + 1);
		return {
			id,
			label: displayChapterNumber(locale, bookUsfm, id),
			brief: briefs.get(`${bookUsfm}.${id}`),
		};
	});

	// Deduplicate merged Septuagint psalm numbers (e.g. Hebrew 9 & 10 -> LXX 9)
	// so the grid never renders duplicate tiles pointing to the same URL.
	const seenLabels = new Map<string, (typeof rawChapters)[number]>();
	for (const chapter of rawChapters) {
		const key = String(chapter.label);
		const existing = seenLabels.get(key);
		if (!existing || (!existing.brief && chapter.brief)) {
			seenLabels.set(key, chapter);
		}
	}
	const chapters = [...seenLabels.values()];
	const briefedCount = chapters.filter((chapter) => chapter.brief).length;

	/**
	 * A book study page earns indexation across all locales (including English)
	 * once at least one chapter in the book has original BibleHearth writing.
	 * Books with zero briefs render `noindex, follow` and stay out of the
	 * sitemap so third-party book introductions do not inflate thin coverage.
	 */
	const indexable = briefedCount > 0;

	// Reciprocal hreflang alternates across locales where this book is also indexable.
	const translatedInto = indexable
		? (await bookBriefLocales(bookUsfm)).filter((candidate) => hasBook(candidate, bookUsfm))
		: [];
	const alternates =
		translatedInto.length > 1
			? translatedInto.map((candidate) => ({
					hreflang: candidate.htmlLang,
					href: bookStudyPath(bookUsfm, candidate),
				}))
			: [];

	const externalLinks = locale.prefix ? [] : externalStudyLinks(bookUsfm, 1);

	const title = t.book.title(bookName);
	const description =
		indexable || hasLocalizedHubs(locale.code)
			? t.book.description(bookName, total)
			: `${bookName} chapter guide and commentary index (${total} chapters) on BibleHearth.`;

	return {
		locale,
		bookSlug,
		bookUsfm,
		bookName,
		total,
		canonicalPath,
		overviews,
		chapters: chapters
			.filter(({ brief }) => !hasLocalizedHubs(locale.code) || brief)
			.map(({ id, label, brief }) => ({
				id,
				label,
				href: chapterStudyPath(bookUsfm, id, locale),
				brief: brief ? { data: { title: brief.data.title } } : undefined,
			})),
		briefedCount,
		indexable,
		alternates,
		externalLinks,
		title,
		description,
		site: context.site.href,
	};
}
