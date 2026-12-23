import type { PageContext } from '../../lib/page/types';
import type { BiblePassage, BibleVersion } from '@youversion/platform-core';
import { entryAlternates } from '../../lib/content/locales';
import { marked } from 'marked';
import { answerPath, answerRefs, findAnswer, listAnswers } from '../../lib/answers';
import { citationLinks } from '../../lib/bible/citations';
import { loadPassages } from '../../lib/bible/passages';
import { expandUsfm } from '../../lib/bible/refs';
import { truncateWords } from '../../lib/bible/text';
import {
	DEGRADED_CACHE_CONTROL,
	READER_CACHE_CONTROL,
	setCacheControl,
} from '../../lib/http';
import { shareCardFromFigure } from '../../lib/images/og';
import { listTopics, topicSubject } from '../../lib/topics';
import {
	displayAbbreviation,
	errorStatus,
	getDefaultVersion,
	listVersions,
	versionSlug,
} from '../../lib/youversion/api';

export async function loadAnswerDetail(context: PageContext) {
	const { locale } = context.locals;
	const slug = context.params.slug;
	if (!slug) {
		return context.notFound();
	}

	const answer = await findAnswer(slug, locale);
	if (!answer) {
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
		const [defaultVersion, catalog] = await Promise.all([
			getDefaultVersion(locale),
			listVersions(locale),
		]);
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

	const anchorVerses = expandUsfm(anchor.passage);
	const [citations, alternates] = await Promise.all([
		citationLinks([...answerRefs(answer), ...anchorVerses], locale, readerSlug),
		entryAlternates('answers', answer.id, (other) => answerPath(answer.id, other)),
	]);
	const anchorReference = citations[anchor.passage]!.label;

	const canonicalPath = answerPath(answer.id, locale);
	const title = answer.data.seoTitle ?? answer.data.question;
	const headline = answer.data.question;
	const description = truncateWords(answer.data.shortAnswer, 155);

	// Include anchor passage and deduplicate so references never repeat in the summary list.
	const citedRefs = [
		...new Set([anchor.passage, ...views.flatMap((view) => view.verses.map((verse) => verse.usfm))]),
	];

	const allTopics = await listTopics(locale);
	const relatedTopics = answer.data.relatedTopics
		.map((ref) => allTopics.find((item) => item.id === ref.id))
		.filter((item): item is (typeof allTopics)[number] => Boolean(item));

	const otherAnswers = (await listAnswers(locale)).filter((item) => item.id !== answer.id);

	const reviewed = answer.data.reviewedAt.toLocaleDateString(locale.prefix ? locale.htmlLang : 'en-US', {
		timeZone: 'UTC',
		year: 'numeric',
		month: 'long',
	});

	const share = answer.data.figure ? await shareCardFromFigure(answer.data.figure) : undefined;
	const versionAbbreviation = version ? displayAbbreviation(version) : '';

	return {
		site: context.site.toString(),
		locale,
		alternates,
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
		citations,
		passages,
		degraded,
		anchorReference,
		anchorVerses,
		canonicalPath,
		title,
		headline,
		description,
		citedRefs,
		relatedTopics: relatedTopics.map(({ id, data }) => ({
			id,
			data: {
				title: data.title,
				...(locale.prefix ? { subject: topicSubject(data, locale) } : {}),
			},
		})),
		otherAnswers: otherAnswers.map((item) => ({
			id: item.id,
			data: { question: item.data.question },
		})),
		reviewed,
		share,
		bodyHtml,
	};
}
