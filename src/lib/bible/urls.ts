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
