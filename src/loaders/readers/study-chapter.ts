import type { BiblePassage, BibleVersion } from '@youversion/platform-core';
import { marked } from 'marked';
import { verseAnswerIndex } from '../../lib/answers';
import { chapterInRange } from '../../lib/bible/chapters';
import {
	bookName as localeBookName,
	hasBook,
	isCanonicalLocaleBookSlug,
	usfmFromLocaleBookSlug,
} from '../../lib/bible/books';
import { displayChapterNumber, hebrewChapter, psalmNumberNote } from '../../lib/bible/psalms';
import { localeChapterReference, localeReference } from '../../lib/bible/refs';
import { hasLocalizedHubs } from '../../lib/i18n/navigation';
import { studyTopics } from '../../lib/i18n/study-topics';
import { truncateWords } from '../../lib/bible/text';
import { loadPassages } from '../../lib/bible/passages';
import { HUB_TRANSLATION_SLUGS } from '../../lib/bible/translations';
import { chapterPath, encodedPath, localeVerseHubPath, versePath } from '../../lib/bible/urls';
import { isNumericChapter } from '../../lib/bible/usfm';
import {
	bookStudyPath,
	briefLocales,
	chapterBriefIndex,
	chapterStudyPath,
	commentaryGist,
	externalStudyLinks,
	loadChapterCommentaries,
	type ChapterBrief,
	type ChapterCommentary,
} from '../../lib/commentary';
import { DEGRADED_CACHE_CONTROL, READER_CACHE_CONTROL, setCacheControl } from '../../lib/http';
import { shareCardFromFigure } from '../../lib/images/og';
import { listTopics } from '../../lib/topics';
import { listVerseBriefs } from '../../lib/verse-briefs';
import {
	displayAbbreviation,
	getDefaultVersion,
	getPassageHtml,
	listVersions,
	versionSlug,
} from '../../lib/youversion/api';
import type { PageContext } from '../../lib/page/types';

type StudyVersion = Pick<
	BibleVersion,
	| 'id'
	| 'abbreviation'
	| 'localized_abbreviation'
	| 'title'
	| 'localized_title'
	| 'copyright'
	| 'info'
	| 'publisher_url'
>;

/** Loads the StudyChapter view once on the server. */
export async function loadStudyChapter(context: PageContext) {
	const locale = context.locals.locale;

	const bookSlug = context.params.book;
	const requestedChapter = context.params.chapter;

	if (!bookSlug || !requestedChapter || !isNumericChapter(requestedChapter)) {
		return context.notFound();
	}

	const bookUsfm = usfmFromLocaleBookSlug(locale, bookSlug);
	const hebrew = bookUsfm ? hebrewChapter(locale, bookUsfm, requestedChapter) : null;
	const chapterId = hebrew === null ? null : String(hebrew);

	if (
		!bookUsfm ||
		!chapterId ||
		!hasBook(locale, bookUsfm) ||
		!chapterInRange(bookUsfm, chapterId)
	) {
		return context.notFound();
	}

	if (!isCanonicalLocaleBookSlug(locale, bookSlug, bookUsfm)) {
		return context.redirect(encodedPath(chapterStudyPath(bookUsfm, chapterId, locale)), 301);
	}

	const usfm = `${bookUsfm}.${chapterId}`;
	const bookName = localeBookName(locale, bookUsfm);
	const bookHref = bookStudyPath(bookUsfm, locale);
	const reference = localeChapterReference(locale, bookUsfm, chapterId);
	const canonicalPath = chapterStudyPath(bookUsfm, chapterId, locale);
	const displayNumber = displayChapterNumber(locale, bookUsfm, chapterId);

	let commentaries: ChapterCommentary[] = [];
	try {
		commentaries = locale.prefix ? [] : await loadChapterCommentaries(bookUsfm, chapterId);
	} catch {
		commentaries = [];
	}

	const [briefs, translatedInto] = await Promise.all([
		chapterBriefIndex(locale),
		briefLocales(usfm),
	]);
	const brief: ChapterBrief | undefined = briefs.get(usfm);

	// Emit hreflang alternates only when this page itself has a brief AND
	// at least one other locale has an authored brief for the same chapter.
	const alternates =
		brief && translatedInto.length > 1
			? translatedInto.map((other) => ({
					hreflang: other.htmlLang,
					href: chapterStudyPath(bookUsfm, chapterId, other),
				}))
			: [];

	const numbering = psalmNumberNote(locale, bookUsfm, Number(chapterId));

	if (commentaries.length === 0 && !brief) {
		return context.notFound();
	}

	const bodyHtml = brief ? await marked.parse(brief.body ?? '') : null;

	let version: StudyVersion | null = null;
	let readerLinks: { slug: string; label: string; href: string }[] = [];
	let passages = new Map<string, BiblePassage | null>();
	let chapterText: BiblePassage | null = null;
	let shownSlug = '';
	let scriptureFailed = false;

	try {
		const [defaultVersion, catalog] = await Promise.all([
			getDefaultVersion(locale),
			listVersions(locale),
		]);
		if (defaultVersion) {
			version = {
				id: defaultVersion.id,
				abbreviation: defaultVersion.abbreviation,
				localized_abbreviation: defaultVersion.localized_abbreviation,
				title: defaultVersion.title,
				localized_title: defaultVersion.localized_title,
				copyright: defaultVersion.copyright,
				info: defaultVersion.info,
				publisher_url: defaultVersion.publisher_url,
			};
		}
		shownSlug = defaultVersion ? versionSlug(defaultVersion, catalog) : '';

		const shortlist = locale.prefix
			? catalog
			: HUB_TRANSLATION_SLUGS.map((wanted) =>
					catalog.find((item) => versionSlug(item, catalog) === wanted),
				).filter((item): item is BibleVersion => Boolean(item));

		readerLinks = shortlist.slice(0, 5).map((item) => {
			const slug = versionSlug(item, catalog);
			return {
				slug,
				label: displayAbbreviation(item),
				href: chapterPath(slug, bookUsfm, chapterId, locale),
			};
		});

		const [chapterResult, keyVerses] = await Promise.all([
			brief && version
				? getPassageHtml(version.id, usfm, {
						headings: true,
						notes: true,
					}).catch(() => {
						scriptureFailed = true;
						return null;
					})
				: null,
			brief?.data.keyVerses.length && version
				? loadPassages(
						version.id,
						brief.data.keyVerses.map((verse) => verse.usfm),
					)
				: { passages, failed: 0 },
		]);
		chapterText = chapterResult;
		passages = keyVerses.passages;
		if (keyVerses.failed > 0) {
			scriptureFailed = true;
		}
	} catch {
		scriptureFailed = true;
	}

	// The translation answered and has no such chapter: the Indonesian Bible has
	// no Jeremiah. The study still stands on its own writing, so say the text is
	// missing and drop the reader links, which would all be 404s.
	const textUnavailable =
		Boolean(locale.prefix && brief && version) && !chapterText && !scriptureFailed;
	if (textUnavailable) {
		readerLinks = [];
	}

	const otherVersions = readerLinks.filter((link) => link.slug !== shownSlug);

	const hasStudyPage = (chapter: number) =>
		chapterInRange(bookUsfm, chapter) && (!locale.prefix || briefs.has(`${bookUsfm}.${chapter}`));

	const prevNum = Number(chapterId) - 1;
	const nextNum = Number(chapterId) + 1;
	const previousStudy = hasStudyPage(prevNum)
		? {
				href: chapterStudyPath(bookUsfm, prevNum, locale),
				label: localeChapterReference(locale, bookUsfm, prevNum),
			}
		: null;
	const nextStudy = hasStudyPage(nextNum)
		? {
				href: chapterStudyPath(bookUsfm, nextNum, locale),
				label: localeChapterReference(locale, bookUsfm, nextNum),
			}
		: null;

	const keyVerseLabels: Record<string, string> = {};
	for (const verse of brief?.data.keyVerses ?? []) {
		keyVerseLabels[verse.usfm] = localeReference(locale, verse.usfm);
	}
	// English has a comparison page for every verse. Elsewhere a reference opens
	// the verse page written in that language, or the version shown above.
	const readerVerseLinks: Record<string, string> = {};
	if (locale.prefix && shownSlug && brief && !textUnavailable) {
		const refs = [
			...brief.data.outline.map(({ verses }) => `${usfm}.${verses}`),
			...Object.keys(keyVerseLabels),
		];
		for (const ref of refs) {
			const [book, chapter, range] = ref.split('.');
			const first = range?.split('-')[0];
			if (book && chapter && first) {
				readerVerseLinks[ref] = versePath(shownSlug, book, chapter, first, locale);
			}
		}
	}

	if (locale.prefix && brief) {
		for (const { data } of await listVerseBriefs(locale)) {
			if (data.usfm in keyVerseLabels) {
				readerVerseLinks[data.usfm] = localeVerseHubPath(data.usfm, locale)!;
			}
		}
	}

	const degraded = Boolean(brief) && (scriptureFailed || !version);
	setCacheControl(context.response, degraded ? DEGRADED_CACHE_CONTROL : READER_CACHE_CONTROL);

	const [allTopics, { byChapter: answersByChapter }] = await Promise.all([
		listTopics(locale),
		verseAnswerIndex(locale),
	]);

	const chapterAnswers = answersByChapter.get(usfm) ?? [];
	const relatedTopics = locale.prefix
		? studyTopics(
				locale.code,
				brief?.data.relatedTopics ?? [],
				new Set(allTopics.map(({ id }) => id)),
			)
		: (brief?.data.relatedTopics ?? [])
				.map((ref) => allTopics.find((topic) => topic.id === ref.id))
				.filter((topic): topic is (typeof allTopics)[number] => Boolean(topic))
				.map((topic) => ({ slug: topic.id, title: topic.data.title }));

	const topics = new Set(brief?.data.relatedTopics.map((topic) => topic.id));
	const relatedStudies =
		hasLocalizedHubs(locale.code) && brief
			? [...briefs.values()]
					.filter(({ data }) => data.usfm !== usfm)
					.map(({ data }) => {
						const [book = '', chapter = ''] = data.usfm.split('.');
						const shared = data.relatedTopics.filter(({ id }) => topics.has(id)).length;
						return { label: data.title, href: chapterStudyPath(book, chapter, locale), shared };
					})
					.filter(({ shared }) => shared > 0)
					.sort((a, b) => b.shared - a.shared)
					.slice(0, 3)
			: [];

	const externalLinks = locale.prefix ? [] : externalStudyLinks(bookUsfm, Number(chapterId));
	const firstSourceAnchor = commentaries[0] ? `#notes-${commentaries[0].source.id}` : null;

	const heading = brief?.data.title ?? `${reference}: Summary and Commentary`;
	const title = brief
		? (brief.data.seoTitle ?? brief.data.title)
		: `${reference}: Summary, Meaning and Commentary`;

	const gist = commentaryGist(commentaries);
	const description = brief
		? truncateWords(brief.data.shortAnswer, 155)
		: gist ||
			`A verse-by-verse study of ${reference}: what the chapter says, what it means, and notes from three commentaries.`;

	const indexable = Boolean(brief);

	const citations = commentaries.map((entry) => ({
		name: entry.source.name,
		author: entry.source.author,
		license: entry.source.license.url,
		url: entry.source.homepage,
	}));

	const share = brief?.data.figure ? await shareCardFromFigure(brief.data.figure) : undefined;

	const reviewed = brief
		? brief.data.reviewedAt.toLocaleDateString(locale.htmlLang, {
				timeZone: 'UTC',
				year: 'numeric',
				month: 'long',
			})
		: null;

	const ogType: 'article' | 'website' = brief ? 'article' : 'website';

	return {
		site: context.site.href,
		locale,
		bookUsfm,
		chapterId,
		bookName,
		bookHref,
		reference,
		canonicalPath,
		displayNumber,
		commentaries,
		// The rendered markdown body travels once as bodyHtml, not again as source.
		brief: brief ? { data: brief.data } : undefined,
		alternates,
		numbering,
		version,
		readerLinks,
		passages,
		chapterText,
		textUnavailable,
		shownSlug,
		otherVersions,
		chapterAnswers,
		relatedTopics,
		relatedStudies,
		externalLinks,
		firstSourceAnchor,
		heading,
		title,
		description,
		indexable,
		share,
		citations,
		reviewed,
		ogType,
		bodyHtml,
		keyVerseLabels,
		readerVerseLinks,
		previousStudy,
		nextStudy,
	};
}
