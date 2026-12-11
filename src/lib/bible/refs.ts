import type { Locale } from '../i18n/locales';
import { bookName as localeBookName, localeBookNameForChapter } from './books';
import { displayChapterNumber } from './psalms';

export {
	chapterOf,
	chapterReference,
	expandUsfm,
	formatReference,
	referenceIndex,
} from './refs-core';

export function localeChapterReference(
	locale: Locale,
	bookUsfm: string,
	chapter: string | number,
): string {
	const name = localeBookNameForChapter(locale, bookUsfm);
	return `${name} ${displayChapterNumber(locale, bookUsfm, chapter)}`;
}

export function localeReference(locale: Locale, usfm: string): string {
	const [book, chapter, verse] = usfm.split('.');
	if (!book) {
		return usfm;
	}
	if (!chapter) {
		return localeBookName(locale, book);
	}
	const chapterText = localeChapterReference(locale, book, chapter);
	return verse ? `${chapterText}:${verse}` : chapterText;
}
