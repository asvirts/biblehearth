import type { PageContext } from '../../lib/page/types';
import { NEW_TESTAMENT_BOOKS, OLD_TESTAMENT_BOOKS, TOTAL_CHAPTERS } from '../../lib/bible/chapters';
import { truncateWords } from '../../lib/bible/text';
import { chapterStudyPath, listChapterBriefs } from '../../lib/commentary';
import { READER_CACHE_CONTROL, setCacheControl } from '../../lib/http';
import { localeForCode } from '../../lib/i18n/locales';
import { hubPath, LANGUAGE_NAMES, LOCALIZED_STUDY_LANGUAGES } from '../../lib/i18n/navigation';
import { localeReference } from '../../lib/bible/refs';
import { hubFigures } from '../../lib/images/hubs';
import { shareCardFromFigure } from '../../lib/images/og';
import { listVerseBriefs } from '../../lib/verse-briefs';
import { verseHubPath } from '../../lib/bible/urls';

export async function loadStudy(context: PageContext) {
	setCacheControl(context.response, READER_CACHE_CONTROL);

	const [briefs, verseBriefs, translations] = await Promise.all([
		listChapterBriefs(),
		listVerseBriefs(),
		Promise.all(
			LOCALIZED_STUDY_LANGUAGES.map(async (lang) => {
				const locale = localeForCode(lang)!;
				const entries = await listChapterBriefs(locale);
				return {
					lang,
					name: LANGUAGE_NAMES[lang],
					path: hubPath(lang, '/study'),
					items: entries.map(({ data }) => {
						const [book = '', chapter = '1'] = data.usfm.split('.');
						return {
							href: chapterStudyPath(book, chapter, locale),
							label: localeReference(locale, data.usfm),
						};
					}),
				};
			}),
		),
	]);
	const verseExplanations = verseBriefs.flatMap(({ data }) => {
		const href = verseHubPath(data.usfm);
		return href ? [{ href, title: data.title, summary: data.summary }] : [];
	});
	const written = briefs.length;
	const allChapters = TOTAL_CHAPTERS.toLocaleString('en-US');
	const title = 'Bible Commentary and Chapter Studies | BibleHearth';
	const description = truncateWords(
		written
			? `Browse ${written} original plain-English Bible chapter studies, ${verseExplanations.length} verse guides, and all ${allChapters} chapters with free commentary notes.`
			: `All ${allChapters} chapters of the Bible, browsable by book, each with notes from three free commentaries.`,
		155,
	);

	const writtenSentence = written
		? `${written} ${written === 1 ? 'chapter has' : 'chapters have'} a study written by us as well: a walk through the chapter in order, in plain English, with the unfamiliar words explained. Those are listed first below.`
		: '';

	const books = [
		{ heading: 'Old Testament', ids: OLD_TESTAMENT_BOOKS },
		{ heading: 'New Testament', ids: NEW_TESTAMENT_BOOKS },
	];

	const figure = hubFigures.study;
	const share = figure ? await shareCardFromFigure(figure) : undefined;

	return {
		site: context.site.toString(),
		briefs: briefs.map((brief) => ({
			id: brief.id,
			title: brief.data.title,
			usfm: brief.data.usfm,
		})),
		translations: translations.filter(({ items }) => items.length),
		verseExplanations,
		title,
		description,
		writtenSentence,
		books,
		figure,
		share,
	};
}
