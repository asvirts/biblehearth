import { displayChapterNumber } from '../lib/bible/psalms';
import { englishBookPath } from '../lib/urls';
import { DEFAULT_LOCALE, type Locale } from '../lib/i18n/locales';
import type { ChapterListBook } from '../loaders/readers/index-projection';
import { readableChapters } from '../lib/youversion/display';

type Props = {
	versionSlug: string;
	book: ChapterListBook;
	locale?: Locale;
};

export default function ChapterGrid(props: Props) {
	const { versionSlug, book, locale = DEFAULT_LOCALE } = props;
	const chapters = readableChapters(book);
	const baseBookHref = book.bookHref ?? englishBookPath(versionSlug, book.id);
	return (
		<div className="chapter-grid">
			{chapters.map((chapter) => {
				const displayed = String(displayChapterNumber(locale, book.id, chapter.id));
				const label = book.id === 'PSA' ? displayed : chapter.title || chapter.id;
				return (
					<a className="tile" key={chapter.id} href={`${baseBookHref}/${displayed}`}>
						{label}
					</a>
				);
			})}
		</div>
	);
}
