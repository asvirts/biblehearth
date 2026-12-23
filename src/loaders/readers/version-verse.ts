import type { BiblePassage, BibleVersion } from '@youversion/platform-core';
import { isCanonicalLocaleBookSlug, usfmFromLocaleBookSlug } from '../../lib/bible/books';
import { hebrewChapter } from '../../lib/bible/psalms';
import { bookSlugFromUsfm, isNumericChapter, isNumericVerse } from '../../lib/bible/usfm';
import { scriptureToPlainText, truncateWords } from '../../lib/bible/text';
import { bookPath, chapterPath, encodedPath, versePath, versionPath } from '../../lib/bible/urls';
import { READER_CACHE_CONTROL, setPageHeaders } from '../../lib/http';
import { titleWithClause } from '../../lib/seo';
import { hasLocalizedHubs } from '../../lib/i18n/navigation';
import { strings } from '../../lib/i18n/strings';
import {
	displayAbbreviation,
	errorStatus,
	findBook,
	getBibleIndex,
	getVerseHtml,
	type IndexedBook,
	resolveVersion,
	verseExists,
} from '../../lib/youversion/api';
import type { PageContext } from '../../lib/page/types';
import { isRouteControl } from '../../lib/page/navigation';
import { projectBookLabel, readerBookTitle } from './index-projection';

/** Loads the VersionVerse view once on the server. */
export async function loadVersionVerse(context: PageContext) {
	const requestedSlug = context.params.version;
	const bookSlug = context.params.book;
	const requestedChapter = context.params.chapter;
	const verseId = context.params.verse;
	const locale = context.locals.locale;

	if (
		!requestedSlug ||
		!bookSlug ||
		!requestedChapter ||
		!verseId ||
		!isNumericChapter(requestedChapter) ||
		!isNumericVerse(verseId)
	) {
		return context.notFound();
	}

	const bookUsfm = usfmFromLocaleBookSlug(locale, bookSlug);
	const normalizedChapter = bookUsfm ? hebrewChapter(locale, bookUsfm, requestedChapter) : null;
	const chapterId = normalizedChapter === null ? null : String(normalizedChapter);
	if (!bookUsfm || !chapterId) {
		return context.notFound();
	}

	if (!isCanonicalLocaleBookSlug(locale, bookSlug, bookUsfm)) {
		return context.redirect(
			encodedPath(versePath(requestedSlug, bookUsfm, chapterId, verseId, locale)),
			301,
		);
	}

	let version: BibleVersion | null = null;
	let slug = requestedSlug;
	let book: IndexedBook | null = null;
	let passage: BiblePassage | null = null;
	let status = 200;

	try {
		const resolved = await resolveVersion(requestedSlug, locale);
		if (!resolved) {
			return context.notFound();
		}

		if (resolved.slug !== requestedSlug) {
			return context.redirect(
				encodedPath(versePath(resolved.slug, bookUsfm, chapterId, verseId, locale)),
				301,
			);
		}

		version = resolved.version;
		slug = resolved.slug;
		const index = await getBibleIndex(resolved.version.id);
		book = findBook(index, bookUsfm);
		if (!book || !verseExists(book, chapterId, verseId)) {
			return context.notFound();
		}

		passage = await getVerseHtml(resolved.version.id, bookUsfm, chapterId, verseId);
		if (!passage) {
			return context.notFound();
		}
	} catch (error) {
		if (isRouteControl(error)) throw error;
		status = errorStatus(error);
		if (status === 404) {
			return context.notFound();
		}
	}

	context.response.status = status;
	setPageHeaders(context.response, status, READER_CACHE_CONTROL);

	const heading =
		passage?.reference || (book ? `${readerBookTitle(locale, book)} ${requestedChapter}:${verseId}` : 'Verse');
	const abbreviation = version ? displayAbbreviation(version) : '';
	const verseText = passage ? scriptureToPlainText(passage.content) : '';
	const title = verseText
		? titleWithClause(heading, abbreviation, verseText)
		: abbreviation
			? `${heading} (${abbreviation}) · BibleHearth`
			: `${heading} · BibleHearth`;
	const readNext = hasLocalizedHubs(locale.code)
		? strings(locale).reader.readFullChapter
		: 'Read the full chapter and compare translations';
	const description = verseText
		? truncateWords(
				`${verseText} — ${heading}, ${abbreviation}. ${readNext}.`,
				155,
			)
		: `Read ${heading} on BibleHearth.`;

	const versionHref = versionPath(slug, locale);
	const bookHref = bookPath(slug, bookUsfm, locale);
	const chapterHref = chapterPath(slug, bookUsfm, chapterId, locale);
	const canonicalPath = versePath(slug, bookUsfm, chapterId, verseId, locale);
	const compareHref = `/verse/${bookSlugFromUsfm(bookUsfm)}/${chapterId}/${verseId}`;

	return {
		requestedChapter,
		verseId,
		locale,
		bookUsfm,
		chapterId,
		version,
		slug,
		versionHref,
		bookHref,
		chapterHref,
		canonicalPath,
		compareHref,
		book: book ? projectBookLabel(book, locale) : null,
		passage,
		status,
		heading,
		title,
		description,
		site: context.site.href,
	};
}
