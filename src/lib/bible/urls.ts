import { bookSlug } from './books';
import { displayChapterNumber } from './psalms';
import { DEFAULT_LOCALE, localePath, type Locale } from '../i18n/locales';

export {
	absoluteMediaUrl,
	absoluteUrl,
	encodedPath,
	englishBookPath,
	englishChapterPath,
	englishVersePath,
	normalizePath,
	siteOrigin,
	truncate,
	verseHubPath,
	versionPath,
} from '../urls';

/** A verse page in one language: `/verse/john/3/16`, `/es/verse/juan/3/16`. */
export function localeVerseHubPath(usfm: string, locale: Locale = DEFAULT_LOCALE): string | null {
	const [book, chapter, verse] = usfm.split('.');
	const first = verse?.split('-')[0];
	if (!book || !chapter || !first) {
		return null;
	}
	const number = displayChapterNumber(locale, book, chapter);
	return localePath(locale, `/verse/${bookSlug(locale, book)}/${number}/${first}`);
}

export function bookPath(
	versionSlug: string,
	bookUsfm: string,
	locale: Locale = DEFAULT_LOCALE,
): string {
	return localePath(locale, `/bible/${versionSlug}/${bookSlug(locale, bookUsfm)}`);
}

export function chapterPath(
	versionSlug: string,
	bookUsfm: string,
	chapterId: string | number,
	locale: Locale = DEFAULT_LOCALE,
): string {
	const number = displayChapterNumber(locale, bookUsfm, chapterId);
	return `${bookPath(versionSlug, bookUsfm, locale)}/${number}`;
}

export function versePath(
	versionSlug: string,
	bookUsfm: string,
	chapterId: string | number,
	verseId: string | number,
	locale: Locale = DEFAULT_LOCALE,
): string {
	return `${chapterPath(versionSlug, bookUsfm, chapterId, locale)}/${verseId}`;
}
