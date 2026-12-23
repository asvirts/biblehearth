import { topicSubject, topicVerses } from './paths';
export { topicPath, topicSubject, topicVerses, topicVerseCount } from './paths';
import type { CollectionEntry } from '../content';
import { localizedEntries } from '../content/locales';
import type { Locale } from '../i18n/locales';
import { referenceIndex } from '../bible/refs';

export type Topic = CollectionEntry<'topics'>;

export type TopicVerse = {
	usfm: string;
	gloss: string;
	groupId: string;
};

export type TopicRef = {
	slug: string;
	title: string;
	/** Set where lowercasing the title does not read as a phrase. */
	subject?: string;
};

/** One language's published topics, alphabetical. Drafts are excluded from every surface. */
export async function listTopics(locale?: Locale): Promise<Topic[]> {
	const topics = await localizedEntries('topics', locale);
	return topics.sort((a, b) => a.data.title.localeCompare(b.data.title, locale?.htmlLang));
}

export async function findTopic(slug: string, locale?: Locale): Promise<Topic | undefined> {
	return (await listTopics(locale)).find((topic) => topic.id === slug);
}

/** Reverse index: which topics cite a given verse or chapter. */
export async function verseTopicIndex(locale?: Locale): Promise<{
	byVerse: Map<string, TopicRef[]>;
	byChapter: Map<string, TopicRef[]>;
}> {
	const topics = await listTopics(locale);
	return referenceIndex(
		topics.map((topic) => ({
			ref: {
				slug: topic.id,
				title: topic.data.title,
				...(locale?.prefix ? { subject: topicSubject(topic.data, locale) } : {}),
			} satisfies TopicRef,
			usfms: topicVerses(topic).map((verse) => verse.usfm),
		})),
		(ref) => ref.slug,
	);
}
