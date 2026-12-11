import type { PageContext } from '../../lib/page/types';
import type { BiblePassage, BibleVersion } from '@youversion/platform-core';
import { getEntry } from '../../lib/content';
import { marked } from 'marked';
import { answerPath, answerRefs, listAnswers } from '../../lib/answers';
import { loadPassages } from '../../lib/bible/passages';
import { expandUsfm, formatReference } from '../../lib/bible/refs';
import { truncateWords } from '../../lib/bible/text';
import { chapterPath } from '../../lib/bible/urls';
import {
	DEGRADED_CACHE_CONTROL,
	READER_CACHE_CONTROL,
	setCacheControl,
} from '../../lib/http';
import { shareCardFromFigure } from '../../lib/images/og';
import { listTopics } from '../../lib/topics';
import {
	displayAbbreviation,
	errorStatus,
	getDefaultVersion,
	listVersions,
	versionSlug,
} from '../../lib/youversion/api';

export async function loadAnswerDetail(context: PageContext) {
	const slug = context.params.slug;
	if (!slug) {
		return context.notFound();
	}

	const answer = await getEntry('answers', slug);
	if (!answer || answer.data.draft) {
		return context.notFound();
	}

	const bodyHtml = await marked.parse(answer.body ?? '');
	const { anchor, views } = answer.data;

	let version: BibleVersion | null = null;
	let readerSlug = '';
	let passages = new Map<string, BiblePassage | null>();
	let failedPassages = 0;
	let upstreamStatus = 200;

	try {
		const [defaultVersion, catalog] = await Promise.all([getDefaultVersion(), listVersions()]);
		version = defaultVersion;
		if (version) {
			readerSlug = versionSlug(version, catalog.length ? catalog : [version]);
			({ passages, failed: failedPassages } = await loadPassages(version.id, answerRefs(answer)));
		}
	} catch (error) {
		upstreamStatus = errorStatus(error);
	}

	const degraded = upstreamStatus !== 200 || !version || failedPassages > 0;
	setCacheControl(context.response, degraded ? DEGRADED_CACHE_CONTROL : READER_CACHE_CONTROL);

	const [anchorBook, anchorChapter] = anchor.chapter.split('.');
	const anchorReference = formatReference(anchor.passage);
	const anchorChapterReference = formatReference(anchor.chapter);
	const anchorChapterHref =
		anchorBook && anchorChapter && readerSlug
			? chapterPath(readerSlug, anchorBook, anchorChapter)
			: '/versions';
	const anchorVerses = expandUsfm(anchor.passage);

	const canonicalPath = answerPath(answer.id);
	const title = answer.data.seoTitle ?? answer.data.question;
	const headline = answer.data.question;
	const description = truncateWords(answer.data.shortAnswer, 155);

	// Include anchor passage and deduplicate so references never repeat in the summary list.
	const citedRefs = [
		...new Set([anchor.passage, ...views.flatMap((view) => view.verses.map((verse) => verse.usfm))]),
	];

	const allTopics = await listTopics();
	const relatedTopics = answer.data.relatedTopics
		.map((ref) => allTopics.find((item) => item.id === ref.id))
		.filter((item): item is (typeof allTopics)[number] => Boolean(item));

	const otherAnswers = (await listAnswers()).filter((item) => item.id !== answer.id);

	const reviewed = answer.data.reviewedAt.toLocaleDateString('en-US', {
		timeZone: 'UTC',
		year: 'numeric',
		month: 'long',
	});

	const share = answer.data.figure ? await shareCardFromFigure(answer.data.figure) : undefined;
	const versionAbbreviation = version ? displayAbbreviation(version) : '';

	return {
		site: context.site.toString(),
		answer: { id: answer.id, data: answer.data },
		anchor,
		views,
		version: version
			? {
					copyright: version.copyright,
					info: version.info,
					publisher_url: version.publisher_url,
					title: version.title,
				}
			: null,
		versionAbbreviation,
		readerSlug,
		passages,
		degraded,
		anchorReference,
		anchorChapterReference,
		anchorChapterHref,
		anchorVerses,
		canonicalPath,
		title,
		headline,
		description,
		citedRefs,
		relatedTopics: relatedTopics.map((item) => ({ id: item.id, data: { title: item.data.title } })),
		otherAnswers: otherAnswers.map((item) => ({
			id: item.id,
			data: { question: item.data.question },
		})),
		reviewed,
		share,
		bodyHtml,
	};
}
