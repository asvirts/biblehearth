import { englishBookPath } from '../lib/urls';
import { DEFAULT_LOCALE, type Locale } from '../lib/i18n/locales';
import { strings } from '../lib/i18n/strings';
import type { BookListItem } from '../loaders/readers/index-projection';

type Props = {
	versionSlug: string;
	books: readonly BookListItem[];
	locale?: Locale;
	headingLevel?: 2 | 3;
};

export default function BookList(props: Props) {
	const { versionSlug, books, locale = DEFAULT_LOCALE, headingLevel = 2 } = props;
	const t = strings(locale);
	const Heading = headingLevel === 3 ? 'h3' : 'h2';

	const groups = [
		{ id: 'old_testament', label: t.testaments.old },
		{ id: 'new_testament', label: t.testaments.new },
		{ id: 'deuterocanon', label: t.testaments.deuterocanon },
	] as const;

	return (
		<>
			{groups.map((group) => {
				const items = books.filter((book) => book.canon === group.id);
				if (items.length === 0) {
					return null;
				}

				return (
					<section key={group.id}>
						<Heading className="canon-label">{group.label}</Heading>
						<div className="book-grid">
							{items.map((book) => (
								<a
									className="tile"
									key={book.id}
									href={book.href ?? englishBookPath(versionSlug, book.id)}
								>
									<span className="tile-kicker">{book.abbreviation}</span>
									{book.title}
								</a>
							))}
						</div>
					</section>
				);
			})}
		</>
	);
}
