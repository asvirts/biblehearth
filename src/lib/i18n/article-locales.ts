import { DEFAULT_LOCALE, localeForCode, type Locale } from './locales';
import { ARTICLE_LANGUAGES } from './navigation';

/** English, then every language that has topic, answer and verse articles. */
export const ARTICLE_LOCALES: readonly Locale[] = [
	DEFAULT_LOCALE,
	...ARTICLE_LANGUAGES.map((lang) => localeForCode(lang)!),
];
