import type { BibleVersion } from '@youversion/platform-core';
import { bookName, bookSlug, hasBook } from '../../lib/bible/books';
import { bookPath } from '../../lib/bible/urls';
import { DEFAULT_LOCALE, type Locale } from '../../lib/i18n/locales';
import { hasLocalizedHubs } from '../../lib/i18n/navigation';
import type { IndexedBible, IndexedBook, IndexedChapter } from '../../lib/youversion/api';
import { readableChapters } from '../../lib/youversion/display';

/** Values needed by the public book picker; chapter and verse indexes stay on the server. */
export type BookListItem = Pick<IndexedBook, 'id' | 'title' | 'abbreviation' | 'canon'> & {
	href?: string;
};
export type ChapterOption = Pick<IndexedChapter, 'id' | 'title'>;
export type ChapterListBook = Pick<IndexedBook, 'id' | 'title' | 'full_title'> & {
	bookHref?: string;
	chapters: readonly ChapterOption[];
};
export type ReaderToolbarBook = Pick<IndexedBook, 'id' | 'title'> & {
	slug?: string;
	chapters?: readonly ChapterOption[];
};
export type ReaderToolbarIndex = { books: readonly ReaderToolbarBook[] };
export type VersionOption = Pick<
	BibleVersion,
	'id' | 'abbreviation' | 'localized_abbreviation' | 'localized_title' | 'title'
>;

/**
 * A book's name in the reader.
 *
 * Languages with their own studies use the names those studies use. Some
 * publishers set titles as headings: the Italian Bible calls Romans "EPISTOLA DI
 * S. PAOLO A'~ROMANI".
 */
export function readerBookTitle(locale: Locale, book: Pick<IndexedBook, 'id' | 'title'>): string {
	return hasLocalizedHubs(locale.code) && hasBook(locale, book.id)
		? bookName(locale, book.id)
		: book.title;
}

/** Project only after server-side existence and previous/next checks finish. */
export function projectBookList(
	index: IndexedBible,
	versionSlug?: string,
	locale: Locale = DEFAULT_LOCALE,
): { books: BookListItem[] } {
	return {
		books: index.books.map(({ id, title, abbreviation, canon }) => ({
			id,
			title: readerBookTitle(locale, { id, title }),
			abbreviation,
			canon,
			...(versionSlug ? { href: bookPath(versionSlug, id, locale) } : {}),
		})),
	};
}

function chapterOptions(book: IndexedBook): ChapterOption[] {
	return readableChapters(book).map(({ id, title }) => ({ id, title }));
}

export function projectChapterList(
	book: IndexedBook,
	versionSlug?: string,
	locale: Locale = DEFAULT_LOCALE,
): ChapterListBook {
	const { id, full_title } = book;
	const title = readerBookTitle(locale, book);
	return {
		id,
		title,
		full_title: title === book.title ? full_title : title,
		...(versionSlug ? { bookHref: bookPath(versionSlug, id, locale) } : {}),
		chapters: chapterOptions(book),
	};
}

export function projectReaderToolbar(
	index: IndexedBible,
	bookId: string,
	locale: Locale = DEFAULT_LOCALE,
): ReaderToolbarIndex {
	return {
		books: index.books.map((book) =>
			book.id === bookId
				? {
						id: book.id,
						title: readerBookTitle(locale, book),
						slug: bookSlug(locale, book.id),
						chapters: chapterOptions(book),
					}
				: {
						id: book.id,
						title: readerBookTitle(locale, book),
						slug: bookSlug(locale, book.id),
					},
		),
	};
}

export function projectBookLabel(
	book: IndexedBook,
	locale: Locale = DEFAULT_LOCALE,
): Pick<IndexedBook, 'id' | 'title'> {
	return { id: book.id, title: readerBookTitle(locale, book) };
}

/** Catalog choices need names and collision-safe slug inputs, not licence text. */
export function projectVersionOptions(catalog: readonly BibleVersion[]): VersionOption[] {
	return catalog.map(({ id, abbreviation, localized_abbreviation, localized_title, title }) => ({
		id,
		abbreviation,
		localized_abbreviation,
		localized_title,
		title,
	}));
}
