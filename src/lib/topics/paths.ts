import { DEFAULT_LOCALE, localePath, type Locale } from '../i18n/locales';
import type { Topic, TopicVerse } from './index';
export function topicPath(slug: string, locale: Locale = DEFAULT_LOCALE): string {
	return localePath(locale, `/topics/${slug}`);
}
export function topicVerses(topic: Pick<Topic, 'data'>): TopicVerse[] {
	return topic.data.groups.flatMap((group) =>
		group.verses.map((verse) => ({ usfm: verse.usfm, gloss: verse.gloss, groupId: group.id })),
	);
}
export function topicVerseCount(topic: Pick<Topic, 'data'>): number {
	return topic.data.groups.reduce((total, group) => total + group.verses.length, 0);
}
/** A topic's name inside a sentence: "anxiety", "la ansiedad". */
export function topicSubject(
	data: Pick<Topic['data'], 'title' | 'inSentence'>,
	locale: Locale = DEFAULT_LOCALE,
): string {
	return locale.prefix ? (data.inSentence ?? data.title) : data.title.toLowerCase();
}
