/**
 * Book slugs and book names, per locale.
 *
 * English keeps its own table in lib/bible/usfm.ts — 103 books including the
 * deuterocanon, hand-kept, and the one every existing URL on the site was built
 * from. Everything here is generated from publisher titles (see
 * scripts/generate-book-slugs.mjs, with corrections in scripts/data/book-names.json)
 * and covers only the books its version carries, which for Croatian is the New
 * Testament and nothing else.
 *
 * Callers pass a locale and never branch on which one it is. English resolving
 * through its own table is an implementation detail of this module, not a
 * special case every page has to remember.
 */
import type { Locale } from '../../i18n/locales';
import {
	BOOK_META,
	bookNameForChapter as englishBookNameForChapter,
	bookNameFromUsfm as englishBookName,
	bookSlugFromUsfm as englishBookSlug,
	isKnownBookId,
	usfmFromBookSlug as englishUsfmFromSlug,
	type BookId,
} from '../usfm';
import { slugifyBookTitle } from './slug';
import { LOCALE_BOOK_TABLES } from './tables';
import type { LocalizedBook } from './types';

export type { LocalizedBook } from './types';
export { slugifyBookTitle } from './slug';

/**
 * Every locale's table, keyed by locale code.
 *
 * The 57 translated tables and their imports are generated together in
 * `tables.ts`, because an import quietly missing from a hand-written list of
 * fifty-seven is a locale that silently has no book names — the exact failure
 * English hit when it was left out of this map.
 *
 * English is added here rather than generated: it is hand-kept in
 * lib/bible/usfm.ts and covers 103 books including the deuterocanon, which no
 * generated table carries. The slug and name lookups below still delegate to
 * usfm.ts, so there is still exactly one English table.
 */
const TABLES: Readonly<Record<string, readonly LocalizedBook[]>> = {
	...LOCALE_BOOK_TABLES,
	en: BOOK_META,
};

type LocaleIndex = {
	books: readonly LocalizedBook[];
	byUsfm: Map<string, LocalizedBook>;
	bySlug: Map<string, LocalizedBook>;
};

const indexes = new Map<string, LocaleIndex>();

function indexFor(locale: Locale): LocaleIndex | null {
	const table = TABLES[locale.code];
	if (!table) {
		return null;
	}
	let cached = indexes.get(locale.code);
	if (!cached) {
		/**
		 * Both spellings resolve; only one is canonical.
		 *
		 * `bySlug` carries the publisher's slug *and* any SEARCH_SLUG override, so
		 * `/pt/salmo/91` and `/pt/salmos/91` both find the Psalms. `bookSlug`
		 * then names one of them as canonical and `isCanonicalLocaleBookSlug`
		 * 301s the other to it — which is how "salmos 91" traffic reaches the
		 * page instead of a 404, without the page existing at two URLs.
		 */
		const bySlug = new Map(table.map((book) => [book.slug, book]));
		for (const [id, slug] of Object.entries(SEARCH_SLUG[locale.code] ?? {})) {
			const book = table.find((entry) => entry.usfm === id);
			if (book && slug) {
				bySlug.set(slug, book);
			}
		}
		for (const [alias, id] of Object.entries(BOOK_ALIASES[locale.code] ?? {})) {
			const book = table.find((entry) => entry.usfm === id);
			if (book && !bySlug.has(alias)) {
				bySlug.set(alias, book);
			}
		}

		cached = {
			books: table,
			byUsfm: new Map(table.map((book) => [book.usfm, book])),
			bySlug,
		};
		indexes.set(locale.code, cached);
	}
	return cached;
}

/**
 * Every book this locale can actually render, in canonical order.
 *
 * Shorter than 66 for a locale whose only licensed version is a New Testament,
 * which is why the book list, the sitemap and the chapter grid all read this
 * rather than iterating the canon. A locale is not missing those books, it does
 * not have them, and offering a link to a chapter with no text behind it is
 * worse than not offering it.
 */
export function localizedBooks(locale: Locale): readonly LocalizedBook[] {
	return indexFor(locale)?.books ?? [];
}

/**
 * Where the publisher's title is not the word people search.
 *
 * The generated slug comes from the publisher's book title, which is right for
 * almost every book in almost every language and wrong for the Psalms in four
 * of them — because a book title and a chapter reference are different phrases,
 * and only the Psalms are routinely cited one chapter at a time:
 *
 * - Portuguese titles the book "Salmos", and "salmo 91" draws 2.5M searches a
 *   month against 276K for "salmos 91".
 * - Russian titles it «Псалтирь», the Psalter — a word essentially nobody pairs
 *   with a number. «Псалом 90» draws 78K.
 * - Romanian titles it „Psalmii", the plural. „Psalmul 50" draws 40K.
 * - French titles it « Psaumes ». « psaume 91 » is the singular people type.
 *
 * Spanish needs no entry: its publisher already titles the book "Salmo".
 *
 * This is the same evidence the CHAPTER_FORM table below rests on, applied to
 * the URL as well as the heading — there is no reason for a page to say "Salmo
 * 91" above a URL that says `salmos`. The publisher's spelling stays a working
 * alias, because `bySlug` still carries it: it resolves and then 301s here, so
 * "salmos 91" traffic lands on the canonical page instead of a 404.
 *
 * Only add a row with search data behind it. A guess here is a canonical URL
 * built on an invented word, which is worse than an unidiomatic one.
 */
const SEARCH_SLUG: Partial<Record<string, Partial<Record<string, string>>>> = {
	pt: { PSA: 'salmo' },
	'pt-pt': { PSA: 'salmo' },
	ru: { PSA: 'псалом' },
	ro: { PSA: 'psalmul' },
	fr: { PSA: 'psaume' },
};

/** Common alternate spellings that resolve and 301 to the canonical book slug. */
const BOOK_ALIASES: Partial<Record<string, Partial<Record<string, string>>>> = {
	es: { salmos: 'PSA' },
	'es-es': { salmos: 'PSA' },
	it: { salmi: 'PSA' },
	pl: { psalmow: 'PSA', psalmy: 'PSA', objawienie: 'REV' },
	// The publisher's own titles, which these pages used before 2026-12.
	ru: {
		'послание-иакова': 'JAS',
		'1-е-посл-петра': '1PE',
		'2-е-посл-петра': '2PE',
		'1-е-посл-иоанна': '1JN',
		'2-е-посл-иоанна': '2JN',
		'3-е-посл-иоанна': '3JN',
		'послание-иуды': 'JUD',
		'послание-римлянам': 'ROM',
		'1-е-посл-коринфянам': '1CO',
		'2-е-посл-коринфянам': '2CO',
		'послание-галатам': 'GAL',
		'послание-эфесянам': 'EPH',
		'послание-филиппийцам': 'PHP',
		'послание-колоссянам': 'COL',
		'1-е-посл-фессалоникийцам': '1TH',
		'2-е-посл-фессалоникийцам': '2TH',
		'1-е-посл-тимофею': '1TI',
		'2-е-посл-тимофею': '2TI',
		'послание-титу': 'TIT',
		'послание-филимону': 'PHM',
		'послание-евреям': 'HEB',
	},
};

export function bookSlug(locale: Locale, usfm: string): string {
	const id = usfm.toUpperCase();
	const override = SEARCH_SLUG[locale.code]?.[id];
	if (override) {
		return override;
	}
	const index = indexFor(locale);
	if (!index) {
		return englishBookSlug(usfm);
	}
	return index.byUsfm.get(id)?.slug ?? englishBookSlug(usfm);
}

export function bookName(locale: Locale, usfm: string): string {
	const index = indexFor(locale);
	if (!index) {
		return englishBookName(usfm);
	}
	const name = index.byUsfm.get(usfm.toUpperCase())?.name ?? englishBookName(usfm);
	// The Portuguese catalog joins the number to the title ("1Coríntios").
	// Use a space in a written reference while preserving the publisher's slug.
	return locale.code === 'pt' ? name.replace(/^(\d)(?=\p{L})/u, '$1 ') : name;
}

/**
 * Does this locale carry this book at all?
 *
 * The question a New Testament locale forces. Answered from the generated
 * table rather than from the canon, so it stays true when a locale's version
 * changes.
 */
export function hasBook(locale: Locale, usfm: string): boolean {
	const index = indexFor(locale);
	if (!index) {
		return isKnownBookId(usfm.toUpperCase());
	}
	return index.byUsfm.has(usfm.toUpperCase());
}

/**
 * A path segment back to a book id, or null.
 *
 * The incoming segment is slugified before it is matched, which is what makes
 * an Arabic or Korean URL survive being copied: `/ar/الأمثال/1` and
 * `/ar/الامثال/1` are the same book, and a Hangul path that arrived
 * NFD-decomposed still resolves. The raw USFM id is accepted too, on the same
 * terms English accepts it — as an alias to redirect, never as a page to serve.
 */
export function usfmFromLocaleBookSlug(
	locale: Locale,
	slug: string,
): BookId | null {
	const index = indexFor(locale);
	if (!index) {
		return englishUsfmFromSlug(slug) as BookId | null;
	}

	const decoded = safeDecode(slug);
	const exact =
		index.bySlug.get(decoded) ?? index.bySlug.get(slugifyBookTitle(decoded));
	if (exact) {
		return exact.usfm;
	}

	const upper = decoded.toUpperCase();
	return index.byUsfm.has(upper) ? (upper as BookId) : null;
}

/**
 * Is this the spelling this locale actually links with?
 *
 * Same contract as the English `isCanonicalBookSlug`: everything else is an
 * alias, and an alias is 301'd rather than served, so one page never exists at
 * two URLs. Non-Latin locales need this more than English does, not less —
 * every hamza variant and every normalisation form of a Korean title resolves,
 * which is exactly why only one of them may be canonical.
 */
export function isCanonicalLocaleBookSlug(
	locale: Locale,
	slug: string,
	usfm: string,
): boolean {
	return bookSlug(locale, usfm) === safeDecode(slug);
}

/**
 * The book name as it reads in front of a chapter number.
 *
 * "Psalms" is the book; one of them is a "Psalm" — and the same split exists in
 * French ("Psaumes" / "Psaume 91") and Portuguese ("Salmos" / "Salmo 91"). It
 * does not exist in the others: Spanish, German, Tagalog and Arabic publishers
 * already title the book in the form used in front of a number, and Korean uses
 * one word for both.
 *
 * Overrides live here, keyed by locale, and default to the publisher's title.
 * That default is the important half — inventing a singular for a language
 * nobody on the team reads would put a grammatical error in the h2 of every
 * chapter of its longest book, which is precisely how this bug shipped in
 * English.
 */
const CHAPTER_FORM: Partial<Record<string, Partial<Record<string, string>>>> = {
	// English is in the table for the same reason it is in TABLES: the moment it
	// stopped being the fall-through case, "Psalms 23" came back.
	en: { PSA: 'Psalm' },
	fr: { PSA: 'Psaume' },
	pt: { PSA: 'Salmo' },
	'pt-pt': { PSA: 'Salmo' },

	/**
	 * Russian and Romanian, added on the evidence of what people search.
	 *
	 * The comment above warns against inventing a singular for a language nobody
	 * on the team reads, and that warning stands — these two are not invented.
	 * The publisher titles produce «Псалтирь 90» and „Psalmii 50": the first is
	 * the name of the Psalter as a book, the second is the plural. Meanwhile
	 * «псалом 90» draws 78,000 searches a month and „psalmul 50" 40,000, which is
	 * the attestation — hundreds of thousands of native speakers a month writing
	 * the form the page should use in front of a number.
	 *
	 * Both are also the forms the Synodal and Romanian Orthodox psalters print as
	 * each psalm's own heading, which is the same fact arriving from the other
	 * direction.
	 */
	ru: {
		PSA: 'Псалом',
		// «1-е послание к Коринфянам 13» puts two numbers around the name. This is
		// how a reference to a numbered letter is written.
		'1CO': '1 Коринфянам',
		'2CO': '2 Коринфянам',
		'1TH': '1 Фессалоникийцам',
		'2TH': '2 Фессалоникийцам',
		'1TI': '1 Тимофею',
		'2TI': '2 Тимофею',
		'1PE': '1 Петра',
		'2PE': '2 Петра',
		'1JN': '1 Иоанна',
		'2JN': '2 Иоанна',
		'3JN': '3 Иоанна',
	},
	ro: { PSA: 'Psalmul' },
	// Same split as French: a plural title, and one of them at a time.
	it: { PSA: 'Salmo' },
	pl: { PSA: 'Psalm' },
};

export function localeBookNameForChapter(locale: Locale, usfm: string): string {
	const index = indexFor(locale);
	if (!index) {
		return englishBookNameForChapter(usfm);
	}
	const id = usfm.toUpperCase();
	return CHAPTER_FORM[locale.code]?.[id] ?? bookName(locale, id);
}

/** A percent-encoded segment, decoded — and left alone when it is not valid. */
function safeDecode(segment: string): string {
	try {
		return decodeURIComponent(segment);
	} catch {
		return segment;
	}
}
