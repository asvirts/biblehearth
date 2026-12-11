import type { PageContext } from '../../lib/page/types';
import type { BiblePassage, BibleVersion } from '@youversion/platform-core';
import { getEntry } from '../../lib/content';
import { marked } from 'marked';
import { loadPassages } from '../../lib/bible/passages';
import { truncateWords } from '../../lib/bible/text';
import { topicStudies } from '../../lib/topics/studies';
import {
	DEGRADED_CACHE_CONTROL,
	READER_CACHE_CONTROL,
	setCacheControl,
} from '../../lib/http';
import { shareCardFromFigure } from '../../lib/images/og';
import { listTopics, topicPath, topicVerseCount, topicVerses } from '../../lib/topics';
import {
	errorStatus,
	getDefaultVersion,
	listVersions,
	versionSlug,
} from '../../lib/youversion/api';

export async function loadTopicDetail(context: PageContext) {
	const slug = context.params.slug;
	if (!slug) {
		return context.notFound();
	}

	const topic = await getEntry('topics', slug);
	if (!topic || topic.data.draft) {
		return context.notFound();
	}

	const bodyHtml = await marked.parse(topic.body ?? '');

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
	const canonicalPath = topicPath(topic.id);
	const title =
		topic.data.seoTitle ??
		`${verseCount} Bible Verses About ${topic.data.title}, Grouped and Explained`;
	const headline = `Bible Verses About ${topic.data.title}`;
	const description = truncateWords(topic.data.shortAnswer, 155);

	const allTopics = await listTopics();
	const relatedTopics = topic.data.related
		.map((ref) => allTopics.find((item) => item.id === ref.id))
		.filter((item): item is (typeof allTopics)[number] => Boolean(item));

	const relatedStudies = await topicStudies(topic);

	const reviewed = topic.data.reviewedAt.toLocaleDateString('en-US', {
		timeZone: 'UTC',
		year: 'numeric',
		month: 'long',
	});

	const share = topic.data.figure ? await shareCardFromFigure(topic.data.figure) : undefined;

	return {
		site: context.site.toString(),
		topic: { id: topic.id, data: topic.data },
		version: version
			? {
					copyright: version.copyright,
					info: version.info,
					publisher_url: version.publisher_url,
					title: version.title,
				}
			: null,
		readerSlug,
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
