import { DEFAULT_LOCALE, localePath, type Locale } from '../i18n/locales';
import type { Answer } from './index';
export function answerPath(slug: string, locale: Locale = DEFAULT_LOCALE): string {
	return localePath(locale, `/answers/${slug}`);
}
export function answerRefs(answer: Answer): string[] {
	return [
		answer.data.anchor.chapter,
		answer.data.anchor.passage,
		...answer.data.views.flatMap((view) => view.verses.map((verse) => verse.usfm)),
	];
}
