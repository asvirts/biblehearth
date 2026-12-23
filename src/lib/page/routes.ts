import { localeForPrefix, splitLocalePath } from '../i18n/locales';
import { hasLocalizedArticles, hasLocalizedHubs, hubPath, isHubPath } from '../i18n/navigation';
import { usfmFromLocaleBookSlug } from '../bible/books';
import { chapterInRange, isCanonicalBook } from '../bible/chapters';
import { hebrewChapter } from '../bible/psalms';
import { isNumericChapter } from '../bible/usfm';
import { encodedPath } from '../bible/urls';
import { bookStudyPath, chapterStudyPath } from '../commentary/paths';
import { RouteControl } from './navigation';

export const PAGE_KINDS = [
	'Home',
	'LocalizedHub',
	'Study',
	'TopicsIndex',
	'TopicDetail',
	'AnswersIndex',
	'AnswerDetail',
	'About',
	'Contact',
	'Privacy',
	'Attributions',
	'StudyBook',
	'StudyChapter',
	'Version',
	'VersionBook',
	'VersionChapter',
	'VersionVerse',
	'VerseHub',
	'VerseOfTheDay',
	'Versions',
	'NotFound',
] as const;
export type PageKind = (typeof PAGE_KINDS)[number];
export type PageMatch = { kind: PageKind; params: Record<string, string> };
const hubs: Record<string, PageKind> = {
	'/': 'Home',
	'/study': 'Study',
	'/topics': 'TopicsIndex',
	'/answers': 'AnswersIndex',
	'/about': 'About',
	'/contact': 'Contact',
	'/privacy': 'Privacy',
	'/attributions': 'Attributions',
	'/versions': 'Versions',
	'/verse-of-the-day': 'VerseOfTheDay',
};

export function matchPage(pathname: string): PageMatch {
	// Normalize uppercase compound/single locale prefixes (e.g. /zh-TW/... -> /zh-tw/...)
	const [, rawFirst = '', ...rawRest] = pathname.split('/');
	if (rawFirst && rawFirst !== rawFirst.toLowerCase()) {
		const matchedLocale = localeForPrefix(rawFirst.toLowerCase());
		if (matchedLocale) {
			const tail = rawRest.length ? `/${rawRest.join('/')}` : '';
			throw new RouteControl(301, encodedPath(`/${matchedLocale.prefix}${tail}`));
		}
	}

	const { locale, rest } = splitLocalePath(pathname);
	if (rest === '/commentary' || rest.startsWith('/commentary/')) {
		const old = rest.slice('/commentary'.length);
		const segs = old.split('/').filter(Boolean);
		if (segs.length === 0) {
			throw new RouteControl(301, hubPath(locale.code, '/study'));
		}
		if (segs.length <= 2) {
			try {
				const bookSeg = decodeURIComponent(segs[0]!);
				const bookUsfm = usfmFromLocaleBookSlug(locale, bookSeg);
				if (bookUsfm && isCanonicalBook(bookUsfm)) {
					if (segs.length === 1) {
						throw new RouteControl(301, encodedPath(bookStudyPath(bookUsfm, locale)));
					}
					const chSeg = decodeURIComponent(segs[1]!);
					if (isNumericChapter(chSeg)) {
						const hebrew = hebrewChapter(locale, bookUsfm, chSeg);
						if (hebrew !== null && chapterInRange(bookUsfm, hebrew)) {
							throw new RouteControl(301, encodedPath(chapterStudyPath(bookUsfm, hebrew, locale)));
						}
					}
				}
			} catch (error) {
				if (error instanceof RouteControl) throw error;
			}
			throw new RouteControl(301, `${locale.prefix ? `/${locale.prefix}` : ''}${old}`);
		}
	}

	// English-only hubs must not serve HTTP 200 duplicates under localized prefixes.
	if (hasLocalizedHubs(locale.code) && isHubPath(rest)) {
		return { kind: rest === '/versions' ? 'Versions' : 'LocalizedHub', params: {} };
	}
	if (Object.hasOwn(hubs, rest)) {
		return locale.prefix ? { kind: 'NotFound', params: {} } : { kind: hubs[rest], params: {} };
	}

	let parts: string[];
	try {
		parts = rest
			.split('/')
			.filter(Boolean)
			.map((part) => decodeURIComponent(part));
	} catch {
		return { kind: 'NotFound', params: {} };
	}
	if (parts.some((part) => part.includes('/') || part.includes('\\') || part.includes('\0')))
		return { kind: 'NotFound', params: {} };

	// Articles exist in English and the languages they have been written in.
	const hasArticles = !locale.prefix || hasLocalizedArticles(locale.code);
	if (parts[0] === 'topics' && parts.length === 2) {
		return hasArticles
			? { kind: 'TopicDetail', params: { slug: parts[1]! } }
			: { kind: 'NotFound', params: {} };
	}
	if (parts[0] === 'answers' && parts.length === 2) {
		return hasArticles
			? { kind: 'AnswerDetail', params: { slug: parts[1]! } }
			: { kind: 'NotFound', params: {} };
	}
	if (parts[0] === 'verse' && parts.length === 4) {
		return hasArticles
			? {
					kind: 'VerseHub',
					params: { book: parts[1]!, chapter: parts[2]!, verse: parts[3]! },
				}
			: { kind: 'NotFound', params: {} };
	}

	if (parts[0] === 'bible' && parts.length >= 2 && parts.length <= 5) {
		const [, version, book, chapter, verse] = parts;
		return {
			kind: (['Version', 'VersionBook', 'VersionChapter', 'VersionVerse'] as const)[
				parts.length - 2
			]!,
			params: Object.fromEntries(
				Object.entries({ version, book, chapter, verse }).filter(
					(entry): entry is [string, string] => entry[1] !== undefined,
				),
			),
		};
	}
	if (parts.length === 1) return { kind: 'StudyBook', params: { book: parts[0]! } };
	if (parts.length === 2)
		return { kind: 'StudyChapter', params: { book: parts[0]!, chapter: parts[1]! } };
	return { kind: 'NotFound', params: {} };
}
