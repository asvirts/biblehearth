import type { PageContext } from '../../lib/page/types';
import {
	NEW_TESTAMENT_BOOKS,
	OLD_TESTAMENT_BOOKS,
	TOTAL_CHAPTERS,
} from '../../lib/bible/chapters';
import { truncateWords } from '../../lib/bible/text';
import { chapterStudyPath, listChapterBriefs } from '../../lib/commentary';
import { READER_CACHE_CONTROL, setCacheControl } from '../../lib/http';
import { TRANSLATED_LOCALES } from '../../lib/i18n/locales';
import { hubFigures } from '../../lib/images/hubs';
import { shareCardFromFigure } from '../../lib/images/og';
import { listVerseBriefs } from '../../lib/verse-briefs';
import { verseHubPath } from '../../lib/bible/urls';

export async function loadStudy(context: PageContext) {
	setCacheControl(context.response, READER_CACHE_CONTROL);

	const [briefs, verseBriefs, translated] = await Promise.all([
		listChapterBriefs(),
		listVerseBriefs(),
		Promise.all(
			TRANSLATED_LOCALES.map(async (locale) => ({
				locale,
				items: await listChapterBriefs(locale),
			})),
		),
	]);
	const verseExplanations = verseBriefs.flatMap(({ data }) => {
		const href = verseHubPath(data.usfm);
		return href ? [{ href, title: data.title, summary: data.summary }] : [];
	});
	const multilingualBriefs = translated.flatMap(({ locale, items }) =>
		items.map((brief) => {
			const [book = '', chapter = '1'] = brief.data.usfm.split('.');
			return {
				href: chapterStudyPath(book, chapter, locale),
				title: brief.data.title,
				lang: locale.htmlLang,
				endonym: locale.endonym,
			};
		}),
	);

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
		multilingualBriefs,
		verseExplanations,
		title,
		description,
		writtenSentence,
		books,
		figure,
		share,
	};
}
