import type { PageContext } from '../../lib/page/types';
import type { BiblePassage, BibleVersion } from '@youversion/platform-core';
import { entryAlternates } from '../../lib/content/locales';
import { marked } from 'marked';
import { citationLinks } from '../../lib/bible/citations';
import { loadPassages } from '../../lib/bible/passages';
import { truncateWords } from '../../lib/bible/text';
import { topicStudies } from '../../lib/topics/studies';
import {
	DEGRADED_CACHE_CONTROL,
	READER_CACHE_CONTROL,
	setCacheControl,
} from '../../lib/http';
import { articleCopy } from '../../lib/i18n/copy/articles';
import { shareCardFromFigure } from '../../lib/images/og';
import {
	findTopic,
	listTopics,
	topicPath,
	topicSubject,
	topicVerseCount,
	topicVerses,
} from '../../lib/topics';
import {
	errorStatus,
	getDefaultVersion,
	listVersions,
	versionSlug,
} from '../../lib/youversion/api';

export async function loadTopicDetail(context: PageContext) {
	const { locale } = context.locals;
	const slug = context.params.slug;
	if (!slug) {
		return context.notFound();
	}

	const topic = await findTopic(slug, locale);
	if (!topic) {
		return context.notFound();
	}

	const bodyHtml = await marked.parse(topic.body ?? '');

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
			({ passages, failed: failedPassages } = await loadPassages(
				version.id,
				topicVerses(topic).map((verse) => verse.usfm),
			));
		}
	} catch (error) {
		upstreamStatus = errorStatus(error);
	}

	const degraded = upstreamStatus !== 200 || !version || failedPassages > 0;
	setCacheControl(context.response, degraded ? DEGRADED_CACHE_CONTROL : READER_CACHE_CONTROL);

	const verseCount = topicVerseCount(topic);
	const canonicalPath = topicPath(topic.id, locale);
	const copy = articleCopy(locale.code);
	const subject = topicSubject(topic.data, locale);
	const heading = locale.prefix ? subject : topic.data.title;
	const title = topic.data.seoTitle ?? copy.topic.seoTitle(verseCount, heading);
	const headline = copy.topic.headline(heading);
	const description = truncateWords(topic.data.shortAnswer, 155);

	const allTopics = await listTopics(locale);
	const relatedTopics = topic.data.related
		.map((ref) => allTopics.find((item) => item.id === ref.id))
		.filter((item): item is (typeof allTopics)[number] => Boolean(item));

	const [relatedStudies, citations, alternates] = await Promise.all([
		topicStudies(topic, locale),
		citationLinks(
			topicVerses(topic).map(({ usfm }) => usfm),
			locale,
			readerSlug,
		),
		entryAlternates('topics', topic.id, (other) => topicPath(topic.id, other)),
	]);

	const reviewed = topic.data.reviewedAt.toLocaleDateString(locale.prefix ? locale.htmlLang : 'en-US', {
		timeZone: 'UTC',
		year: 'numeric',
		month: 'long',
	});

	const share = topic.data.figure ? await shareCardFromFigure(topic.data.figure) : undefined;

	return {
		site: context.site.toString(),
		locale,
		alternates,
		topic: { id: topic.id, data: topic.data },
		version: version
			? {
					copyright: version.copyright,
					info: version.info,
					publisher_url: version.publisher_url,
					title: version.title,
				}
			: null,
		citations,
		subject,
		passages,
		degraded,
		canonicalPath,
		title,
		headline,
		description,
		relatedTopics: relatedTopics.map((item) => ({ id: item.id, data: { title: item.data.title } })),
		relatedStudies,
		reviewed,
		share,
		bodyHtml,
	};
}
