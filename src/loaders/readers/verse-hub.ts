import { verseAnswerIndex } from '../../lib/answers';
import { chapterBriefIndex } from '../../lib/commentary';
import {
	bookNameForChapter,
	isCanonicalBookSlug,
	isNumericChapter,
	isNumericVerse,
	usfmFromBookSlug,
	verseUsfm,
} from '../../lib/bible/usfm';
import { scriptureToPlainText, truncateWords } from '../../lib/bible/text';
import { adjacentVerse } from '../../lib/bible/verse-navigation';
import { chapterInRange, isCanonicalBook } from '../../lib/bible/chapters';
import { verseHubPath } from '../../lib/urls';
import { descriptionWithClause, titleWithClause } from '../../lib/seo';
import { verseTopicIndex } from '../../lib/topics';
import { displayAbbreviation, getBibleIndex } from '../../lib/youversion/api';
import { loadVerseHub as loadVerseHubData } from '../../lib/youversion/verse-hub';
import type { PageContext } from '../../lib/page/types';
import { verseBriefFor } from '../../lib/verse-briefs';
import { DEGRADED_CACHE_CONTROL, setCacheControl } from '../../lib/http';

/** Loads the VerseHub view once on the server. */
export async function loadVerseHub(context: PageContext, loadVerse = loadVerseHubData) {
	const bookSlug = context.params.book;
	const chapterId = context.params.chapter;
	const verseId = context.params.verse;

	if (
		!bookSlug ||
		!chapterId ||
		!verseId ||
		!isNumericChapter(chapterId) ||
		!isNumericVerse(verseId)
	) {
		return context.notFound();
	}

	const bookUsfm = usfmFromBookSlug(bookSlug);
	if (
		!bookUsfm ||
		!Number.isSafeInteger(Number(chapterId)) ||
		!Number.isSafeInteger(Number(verseId)) ||
		Number(chapterId) < 1 ||
		Number(verseId) < 1 ||
		(isCanonicalBook(bookUsfm) && !chapterInRange(bookUsfm, chapterId))
	) {
		return context.notFound();
	}
	if (String(Number(chapterId)) !== chapterId || String(Number(verseId)) !== verseId) {
		return context.notFound();
	}

	const usfm = verseUsfm(bookUsfm, chapterId, verseId);

	if (!isCanonicalBookSlug(bookSlug, bookUsfm)) {
		const canonical = verseHubPath(usfm);
		if (canonical) {
			return context.redirect(canonical, 301);
		}
	}

	const reference = `${bookNameForChapter(bookUsfm)} ${chapterId}:${verseId}`;

	const [brief, { renderings: rawRenderings, status, headers }, chapterBriefs] = await Promise.all([
		verseBriefFor(usfm),
		loadVerse(bookUsfm, chapterId, verseId),
		chapterBriefIndex(),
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
	}));

	const primary = renderings[0];
	const verseText = primary ? scriptureToPlainText(primary.passage.content) : '';

	const canonicalPath = `/verse/${bookSlug}/${chapterId}/${verseId}`;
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
		verseTopicIndex(),
		verseAnswerIndex(),
	]);
	const relatedTopics = topicsByVerse.get(usfm) ?? [];
	const relatedAnswers = answersByVerse.get(usfm) ?? [];

	let previousLink: { href: string; label: string } | null = null;
	let nextLink: { href: string; label: string } | null = null;
	if (primary) {
		try {
			const index = await getBibleIndex(primary.version.id);
			const linkFor = (direction: 'next' | 'previous') => {
				const neighbor = adjacentVerse(
					index.books,
					{ bookId: bookUsfm, chapterId, verseId },
					direction,
				);
				if (!neighbor) return null;
				const path = verseHubPath(verseUsfm(neighbor.bookId, neighbor.chapterId, neighbor.verseId));
				return path
					? {
							href: path,
							label: `${bookNameForChapter(neighbor.bookId)} ${neighbor.chapterId}:${neighbor.verseId}`,
						}
					: null;
			};
			previousLink = linkFor('previous');
			nextLink = linkFor('next');
		} catch {
			// Navigation is optional.
		}
	}

	return {
		brief,
		hasChapterBrief: chapterBriefs.has(`${bookUsfm}.${chapterId}`),
		bookSlug,
		chapterId,
		verseId,
		bookUsfm,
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
