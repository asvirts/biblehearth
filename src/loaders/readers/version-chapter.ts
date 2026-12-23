import type { BiblePassage, BibleVersion } from '@youversion/platform-core';
import { verseAnswerIndex, type AnswerRef } from '../../lib/answers';
import {
	bookSlug as localeBookSlug,
	isCanonicalLocaleBookSlug,
	usfmFromLocaleBookSlug,
} from '../../lib/bible/books';
import { chapterBriefIndex, chapterStudyPath } from '../../lib/commentary';
import { displayChapterNumber, hebrewChapter } from '../../lib/bible/psalms';
import { localeChapterReference } from '../../lib/bible/refs';
import { chapterUsfm, isNumericChapter } from '../../lib/bible/usfm';
import { scriptureToPlainText, truncateWords } from '../../lib/bible/text';
import { verseTopicIndex, type TopicRef } from '../../lib/topics';
import { bookPath, chapterPath, encodedPath, versionPath } from '../../lib/bible/urls';
import { READER_CACHE_CONTROL, setPageHeaders } from '../../lib/http';
import { strings } from '../../lib/i18n/strings';
import {
	adjacentReadableChapter,
	chapterExists,
	displayAbbreviation,
	errorStatus,
	findBook,
	getBibleIndex,
	getPassageHtml,
	type IndexedBible,
	type IndexedBook,
	listVersions,
	resolveVersion,
} from '../../lib/youversion/api';
import type { PageContext } from '../../lib/page/types';
import { isRouteControl } from '../../lib/page/navigation';
import { projectBookLabel, projectReaderToolbar, projectVersionOptions } from './index-projection';

/** Read a chapter only after its selected translation's index confirms it exists. */
export async function readIndexedChapter(
	index: IndexedBible,
	versionId: number,
	bookUsfm: string,
	chapterId: string,
	loadPassage = getPassageHtml,
): Promise<{ book: IndexedBook; passage: BiblePassage } | null> {
	const book = findBook(index, bookUsfm);
	if (!book || !chapterExists(book, chapterId)) return null;
	const passage = await loadPassage(versionId, chapterUsfm(bookUsfm, chapterId), {
		headings: true,
		notes: true,
	});
	return passage ? { book, passage } : null;
}

/** Loads the VersionChapter view once on the server. */
export async function loadVersionChapter(context: PageContext) {
	const requestedSlug = context.params.version;
	const bookSlug = context.params.book;
	const requestedChapter = context.params.chapter;
	const locale = context.locals.locale;
	const t = strings(locale);

	if (!requestedSlug || !bookSlug || !requestedChapter || !isNumericChapter(requestedChapter)) {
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
			encodedPath(chapterPath(requestedSlug, bookUsfm, chapterId, locale)),
			301,
		);
	}

	let version: BibleVersion | null = null;
	let slug = requestedSlug;
	let index: IndexedBible | null = null;
	let book: IndexedBook | null = null;
	let catalog: BibleVersion[] = [];
	let passage: BiblePassage | null = null;
	let previousHref: string | null = null;
	let nextHref: string | null = null;
	let status = 200;

	try {
		const resolved = await resolveVersion(requestedSlug, locale);
		if (!resolved) {
			return context.notFound();
		}

		if (resolved.slug !== requestedSlug) {
			return context.redirect(
				encodedPath(chapterPath(resolved.slug, bookUsfm, chapterId, locale)),
				301,
			);
		}

		version = resolved.version;
		slug = resolved.slug;
		[index, catalog] = await Promise.all([
			getBibleIndex(resolved.version.id),
			listVersions(locale),
		]);
		const selected = await readIndexedChapter(index, resolved.version.id, bookUsfm, chapterId);
		if (!selected) {
			return context.notFound();
		}
		({ book, passage } = selected);

		const previous = adjacentReadableChapter(index, book.id, chapterId, 'previous');
		const next = adjacentReadableChapter(index, book.id, chapterId, 'next');
		previousHref = previous ? chapterPath(slug, previous.bookId, previous.chapterId, locale) : null;
		nextHref = next ? chapterPath(slug, next.bookId, next.chapterId, locale) : null;
	} catch (error) {
		if (isRouteControl(error)) throw error;
		status = errorStatus(error);
		if (status === 404) {
			return context.notFound();
		}
	}

	context.response.status = status;
	setPageHeaders(context.response, status, READER_CACHE_CONTROL);

	const chapterKey = book ? `${book.id}.${chapterId}` : '';
	const [topicsIndex, answersIndex, briefs] = await Promise.all([
		locale.prefix ? Promise.resolve({ byChapter: new Map<string, TopicRef[]>() }) : verseTopicIndex(),
		locale.prefix ? Promise.resolve({ byChapter: new Map<string, AnswerRef[]>() }) : verseAnswerIndex(),
		chapterBriefIndex(locale),
	]);
	const chapterTopics =
		!locale.prefix && book ? (topicsIndex.byChapter.get(chapterKey) ?? []) : [];
	const chapterAnswers =
		!locale.prefix && book ? (answersIndex.byChapter.get(chapterKey) ?? []) : [];
	const chapterBrief = book ? briefs.get(chapterKey) : undefined;

	const reference = book ? localeChapterReference(locale, book.id, chapterId) : 'Chapter';
	const displayNumber = book ? displayChapterNumber(locale, book.id, chapterId) : chapterId;
	const abbreviation = version ? displayAbbreviation(version) : '';
	const heading = book && version ? `${reference} (${abbreviation})` : 'Chapter';

	const snippet = passage ? scriptureToPlainText(passage.content) : '';
	const title =
		book && version
			? `${reference} (${abbreviation}) — ${t.reader.readOnlineFree}`
			: 'Read the Bible Online Free · BibleHearth';
	const description = snippet
		? truncateWords(`${reference} (${abbreviation}): ${snippet}`, 155)
		: `Read ${heading} on BibleHearth.`;

	const versionHref = versionPath(slug, locale);
	const bookHref = bookPath(slug, bookUsfm, locale);
	const canonicalPath = chapterPath(slug, bookUsfm, chapterId, locale);
	const studyHref = chapterStudyPath(bookUsfm, chapterId, locale);
	const currentBookSlug = localeBookSlug(locale, bookUsfm);

	return {
		locale,
		bookUsfm,
		chapterId,
		version,
		slug,
		versionHref,
		bookHref,
		canonicalPath,
		studyHref,
		currentBookSlug,
		index: index && book ? projectReaderToolbar(index, book.id, locale) : null,
		book: book ? projectBookLabel(book, locale) : null,
		catalog: projectVersionOptions(catalog),
		passage,
		previousHref,
		nextHref,
		status,
		chapterTopics,
		chapterAnswers,
		chapterBrief: chapterBrief ? { data: { title: chapterBrief.data.title } } : null,
		reference,
		displayNumber,
		heading,
		title,
		description,
		site: context.site.href,
	};
}
