import type { BibleVersion } from '@youversion/platform-core';
import { displayChapterNumber } from '../lib/bible/psalms';
import { bookSlugFromUsfm } from '../lib/bible/usfm';
import { DEFAULT_LOCALE, localePath, type Locale } from '../lib/i18n/locales';
import { strings } from '../lib/i18n/strings';
import type { ReaderToolbarIndex, VersionOption } from '../loaders/readers/index-projection';
import { displayAbbreviation, readableChapters, versionSlug } from '../lib/youversion/display';

type Props = {
	catalog: readonly VersionOption[];
	version: BibleVersion;
	index: ReaderToolbarIndex;
	bookId: string;
	chapterId: string;
	locale?: Locale;
	currentBookSlug?: string;
};

export default function ReaderToolbar(props: Props) {
	const {
		catalog,
		version,
		index,
		bookId,
		chapterId,
		locale = DEFAULT_LOCALE,
		currentBookSlug,
	} = props;
	const t = strings(locale);
	const currentSlug = versionSlug(version, catalog);
	const currentBook = index.books.find((book) => book.id === bookId);
	const chapters = currentBook ? readableChapters(currentBook) : [];
	const selectedBookSlug = currentBookSlug ?? currentBook?.slug ?? bookSlugFromUsfm(bookId);
	const selectedChapter = displayChapterNumber(locale, bookId, chapterId);
	return (
		<form className="toolbar" method="get" action={localePath(locale, '/read')}>
			<label className="field-wide">
				{t.toolbar.version}
				<select name="version" defaultValue={currentSlug}>
					{catalog.map((item) => {
						const slug = versionSlug(item, catalog);
						return (
							<option key={item.id} value={slug}>
								{displayAbbreviation(item)} — {item.localized_title || item.title}
							</option>
						);
					})}
				</select>
			</label>
			<label>
				{t.toolbar.book}
				<select name="book" defaultValue={selectedBookSlug}>
					{index.books.map((book) => (
						<option key={book.id} value={book.slug ?? bookSlugFromUsfm(book.id)}>
							{book.title}
						</option>
					))}
				</select>
			</label>
			<label>
				{t.toolbar.chapter}
				<select name="chapter" defaultValue={selectedChapter}>
					{chapters.map((chapter) => {
						const value = String(displayChapterNumber(locale, bookId, chapter.id));
						const label = bookId === 'PSA' ? value : chapter.title || chapter.id;
						return (
							<option key={chapter.id} value={value}>
								{label}
							</option>
						);
					})}
				</select>
			</label>
			<button type="submit">{t.toolbar.go}</button>
		</form>
	);
}
