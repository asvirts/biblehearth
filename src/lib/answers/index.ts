import { answerRefs } from './paths';
export { answerPath, answerRefs } from './paths';
import type { CollectionEntry } from '../content';
import { localizedEntries } from '../content/locales';
import type { Locale } from '../i18n/locales';
import { referenceIndex } from '../bible/refs';

export type Answer = CollectionEntry<'answers'>;

export type AnswerRef = {
	slug: string;
	/** The question as people type it. Used verbatim as the link text. */
	question: string;
};

/** One language's published answers, newest first. Drafts are excluded from every surface. */
export async function listAnswers(locale?: Locale): Promise<Answer[]> {
	const answers = await localizedEntries('answers', locale);
	return answers.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export async function findAnswer(slug: string, locale?: Locale): Promise<Answer | undefined> {
	return (await listAnswers(locale)).find((answer) => answer.id === slug);
}

/**
 * Every reference an answer cites: the passage under discussion plus the
 * supporting verses attached to each reading.
 *
 * This is the list that feeds both the reverse link index and the verse-hub
 * sitemap seed, so a citation added to the markdown propagates everywhere
 * without a second edit.
 */

/** Reverse index: which answers discuss a given verse or chapter. */
export async function verseAnswerIndex(locale?: Locale): Promise<{
	byVerse: Map<string, AnswerRef[]>;
	byChapter: Map<string, AnswerRef[]>;
}> {
	const answers = await listAnswers(locale);
	return referenceIndex(
		answers.map((answer) => ({
			ref: {
				slug: answer.id,
				question: answer.data.question,
			} satisfies AnswerRef,
			usfms: answerRefs(answer),
		})),
		(ref) => ref.slug,
	);
}
