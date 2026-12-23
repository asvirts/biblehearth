import { verseAnswerIndex } from '../../lib/answers';
import { bookStudyPath, chapterBriefIndex, chapterStudyPath } from '../../lib/commentary';
import {
	bookName as localeBookName,
	isCanonicalLocaleBookSlug,
	usfmFromLocaleBookSlug,
} from '../../lib/bible/books';
import { hebrewChapter } from '../../lib/bible/psalms';
import { localeChapterReference, localeReference } from '../../lib/bible/refs';
import {
	chapterPath,
	encodedPath,
	localeVerseHubPath,
	versePath,
	versionPath,
} from '../../lib/bible/urls';
import { entryAlternates } from '../../lib/content/locales';
import { isNumericChapter, isNumericVerse, verseUsfm } from '../../lib/bible/usfm';
import { scriptureToPlainText, truncateWords } from '../../lib/bible/text';
import { adjacentVerse } from '../../lib/bible/verse-navigation';
import { chapterInRange, isCanonicalBook } from '../../lib/bible/chapters';
import { descriptionWithClause, titleWithClause } from '../../lib/seo';
import { verseTopicIndex } from '../../lib/topics';
import { displayAbbreviation, getBibleIndex } from '../../lib/youversion/api';
import { loadVerseHub as loadVerseHubData } from '../../lib/youversion/verse-hub';
import type { PageContext } from '../../lib/page/types';
import { verseBriefFor } from '../../lib/verse-briefs';
import { DEGRADED_CACHE_CONTROL, setCacheControl } from '../../lib/http';

/** Loads the VerseHub view once on the server. */
export async function loadVerseHub(context: PageContext, loadVerse = loadVerseHubData) {
	const { locale } = context.locals;
	const bookSlug = context.params.book;
	const requestedChapter = context.params.chapter;
	const verseId = context.params.verse;

	if (
		!bookSlug ||
		!requestedChapter ||
		!verseId ||
		!isNumericChapter(requestedChapter) ||
		!isNumericVerse(verseId)
	) {
		return context.notFound();
	}

	const bookUsfm = usfmFromLocaleBookSlug(locale, bookSlug);
	const hebrew = bookUsfm ? hebrewChapter(locale, bookUsfm, requestedChapter) : null;
	const chapterId = String(hebrew ?? requestedChapter);
	if (
		!bookUsfm ||
		hebrew === null ||
		!Number.isSafeInteger(Number(chapterId)) ||
		!Number.isSafeInteger(Number(verseId)) ||
		Number(chapterId) < 1 ||
		Number(verseId) < 1 ||
		(isCanonicalBook(bookUsfm) && !chapterInRange(bookUsfm, chapterId))
	) {
		return context.notFound();
	}
	if (String(Number(requestedChapter)) !== requestedChapter || String(Number(verseId)) !== verseId) {
		return context.notFound();
	}

	const usfm = verseUsfm(bookUsfm, chapterId, verseId);

	const brief = await verseBriefFor(usfm, locale);
	// Every English verse has a comparison page. The other languages have only the
	// pages somebody wrote, and send every other verse to the reader instead.
	if (locale.prefix && !brief) {
		return context.notFound();
	}

	const canonicalPath = localeVerseHubPath(usfm, locale)!;
	if (!isCanonicalLocaleBookSlug(locale, bookSlug, bookUsfm)) {
		return context.redirect(encodedPath(canonicalPath), 301);
	}

	const reference = localeReference(locale, usfm);

	const [{ renderings: rawRenderings, status, headers }, chapterBriefs, alternates] =
		await Promise.all([
			loadVerse(bookUsfm, chapterId, verseId, locale),
			chapterBriefIndex(locale),
			brief
				? entryAlternates('verses', brief.slug, (other) => localeVerseHubPath(usfm, other)!)
				: [],
		]);
	if (status === 404) {
		return context.notFound();
	}

	context.response.status = brief ? 200 : status;
	headers.forEach((value, name) => context.response.headers.set(name, value));
	if (brief) {
		if (status !== 200) {
			// The original article remains useful when its licensed text is unavailable.
			setCacheControl(context.response, DEGRADED_CACHE_CONTROL);
			context.response.headers.delete('Retry-After');
		}
	}

	// Keep only the fields the view needs so unused catalog metadata stays server-side.
	const renderings = rawRenderings.map(({ slug, version, passage }) => ({
		slug,
		version: {
			id: version.id,
			abbreviation: version.abbreviation,
			localized_abbreviation: version.localized_abbreviation,
			title: version.title,
			localized_title: version.localized_title,
			copyright: version.copyright,
			info: version.info,
			publisher_url: version.publisher_url,
		},
		passage,
		href: versePath(slug, bookUsfm, chapterId, verseId, locale),
		chapterHref: chapterPath(slug, bookUsfm, chapterId, locale),
		aboutHref: versionPath(slug, locale),
	}));

	const primary = renderings[0];
	const verseText = primary ? scriptureToPlainText(primary.passage.content) : '';

	const translations = renderings.map((item) => displayAbbreviation(item.version));

	const title = brief
		? (brief.seoTitle ?? brief.title)
		: renderings.length
			? titleWithClause(reference, `in ${renderings.length} Translations`, verseText)
			: `${reference} — Compare Bible Translations`;

	const description = brief
		? truncateWords(brief.summary, 155)
		: descriptionWithClause(
				verseText,
				renderings.length
					? `${reference} side by side in ${renderings.length} translations: ${translations.join(', ')}.`
					: `Compare ${reference} across Bible translations on BibleHearth.`,
				renderings.length ? 'Each links to the full chapter.' : '',
			);

	const [{ byVerse: topicsByVerse }, { byVerse: answersByVerse }] = await Promise.all([
		verseTopicIndex(locale),
		verseAnswerIndex(locale),
	]);
	const relatedTopics = topicsByVerse.get(usfm) ?? [];
	const relatedAnswers = answersByVerse.get(usfm) ?? [];

	let previousLink: { href: string; label: string } | null = null;
	let nextLink: { href: string; label: string } | null = null;
	if (primary && !locale.prefix) {
		try {
			const index = await getBibleIndex(primary.version.id);
			const linkFor = (direction: 'next' | 'previous') => {
				const neighbor = adjacentVerse(
					index.books,
					{ bookId: bookUsfm, chapterId, verseId },
					direction,
				);
				if (!neighbor) return null;
				const next = verseUsfm(neighbor.bookId, neighbor.chapterId, neighbor.verseId);
				const path = localeVerseHubPath(next, locale);
				return path ? { href: path, label: localeReference(locale, next) } : null;
			};
			previousLink = linkFor('previous');
			nextLink = linkFor('next');
		} catch {
			// Navigation is optional.
		}
	}

	const hasChapterBrief = chapterBriefs.has(`${bookUsfm}.${chapterId}`);
	// Outside English a book page exists only where one of its chapters is written.
	const hasBookPage =
		!locale.prefix || [...chapterBriefs.keys()].some((key) => key.startsWith(`${bookUsfm}.`));
	return {
		locale,
		alternates,
		brief,
		hasChapterBrief,
		book: {
			label: localeBookName(locale, bookUsfm),
			href: hasBookPage ? bookStudyPath(bookUsfm, locale) : undefined,
		},
		chapter: {
			label: localeChapterReference(locale, bookUsfm, chapterId),
			href:
				!locale.prefix || hasChapterBrief
					? chapterStudyPath(bookUsfm, chapterId, locale)
					: undefined,
		},
		reviewed: brief
			? brief.reviewedAt.toLocaleDateString(locale.prefix ? locale.htmlLang : 'en-US', {
					timeZone: 'UTC',
					year: 'numeric',
					month: 'long',
					day: 'numeric',
				})
			: '',
		reference,
		renderings,
		status,
		canonicalPath,
		title,
		description,
		relatedTopics,
		relatedAnswers,
		previousLink,
		nextLink,
		site: context.site.href,
	};
}
