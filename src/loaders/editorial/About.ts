import type { PageContext } from '../../lib/page/types';
import { listAnswers } from '../../lib/answers';
import { TOTAL_CHAPTERS } from '../../lib/bible/chapters';
import { listChapterBriefs } from '../../lib/commentary';
import { READER_CACHE_CONTROL, setCacheControl } from '../../lib/http';
import { TRANSLATED_LOCALES } from '../../lib/i18n/locales';
import { listTopics } from '../../lib/topics';
import { hubFigures } from '../../lib/images/hubs';
import { shareCardFromFigure } from '../../lib/images/og';
import { listVerseBriefs } from '../../lib/verse-briefs';

export async function loadAbout(context: PageContext) {
	setCacheControl(context.response, READER_CACHE_CONTROL);

	const [briefs, localizedBriefs, topics, answers, verses] = await Promise.all([
		listChapterBriefs(),
		Promise.all(TRANSLATED_LOCALES.map((locale) => listChapterBriefs(locale))),
		listTopics(),
		listAnswers(),
		listVerseBriefs(),
	]);

	const written = briefs.length;
	const localizedWritten = localizedBriefs.flat().length;
	const unwritten = TOTAL_CHAPTERS - written;

	const title = 'About BibleHearth · Who Writes This and Why';
	const description =
		'Learn who publishes BibleHearth, how its studies are written and reviewed, and how to report a correction.';
	const publisherDescription =
		'A free Bible site for people who are still getting oriented to Scripture, with licensed translations and clear studies of chapters, verses, topics, and common questions.';

	const figure = hubFigures.about;
	const share = figure ? await shareCardFromFigure(figure) : undefined;

	return {
		site: context.site.toString(),
		topicCount: topics.length,
		answerCount: answers.length,
		verseCount: verses.length,
		localizedWritten,
		written,
		unwritten,
		title,
		description,
		publisherDescription,
		figure,
		share,
	};
}
