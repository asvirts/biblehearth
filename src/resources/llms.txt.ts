import type { ResourceHandler } from '../lib/page/types';
import { answerPath, listAnswers } from '../lib/answers';
import { truncateWords } from '../lib/bible/text';
import { absoluteUrl, localeVerseHubPath, verseHubPath } from '../lib/bible/urls';
import { STUDY_HUB_PATH, chapterStudyPath, listChapterBriefs } from '../lib/commentary';
import { MARKDOWN_CACHE_CONTROL } from '../lib/http';
import { ARTICLE_LOCALES } from '../lib/i18n/article-locales';
import { TRANSLATED_LOCALES } from '../lib/i18n/locales';
import { ABOUT_PATH, CONTACT_PATH, PRIVACY_PATH } from '../lib/site';
import { etagMatches, weakEtag } from '../lib/sitemap';
import { articleCopy } from '../lib/i18n/copy/articles';
import { listTopics, topicPath, topicSubject } from '../lib/topics';
import { listVerseBriefs } from '../lib/verse-briefs';

export const GET: ResourceHandler = async ({ request, site }) => {
	const [briefs, localizedBriefs, topics, answers, verses] = await Promise.all([
		listChapterBriefs(),
		Promise.all(
			TRANSLATED_LOCALES.map(async (locale) => ({
				locale,
				items: await listChapterBriefs(locale),
			})),
		),
		listTopics(),
		listAnswers(),
		listVerseBriefs(),
	]);

	const md = (path: string) => `${absoluteUrl(site, path)}.md`;
	const entry = (label: string, url: string, note: string) =>
		`- [${label}](${url}): ${truncateWords(note, 170)}`;

	const multilingualEntries = localizedBriefs.flatMap(({ locale, items }) =>
		items.map((brief) => {
			const [book = '', chapter = '1'] = brief.data.usfm.split('.');
			return entry(
				`${brief.data.title} (${locale.endonym})`,
				md(chapterStudyPath(book, chapter, locale)),
				brief.data.shortAnswer,
			);
		}),
	);

	const multilingualArticles = (
		await Promise.all(
			ARTICLE_LOCALES.filter((locale) => locale.prefix).map(async (locale) => {
				const [topics, answers, verses] = await Promise.all([
					listTopics(locale),
					listAnswers(locale),
					listVerseBriefs(locale),
				]);
				const { versesAbout } = articleCopy(locale.code);
				const name = (title: string) => `${title} (${locale.endonym})`;
				return [
					...verses.map(({ data }) =>
						entry(name(data.title), md(localeVerseHubPath(data.usfm, locale)!), data.summary),
					),
					...topics.map(({ id, data }) =>
						entry(
							name(versesAbout(topicSubject(data, locale))),
							md(topicPath(id, locale)),
							data.shortAnswer,
						),
					),
					...answers.map(({ id, data }) =>
						entry(name(data.question), md(answerPath(id, locale)), data.shortAnswer),
					),
				];
			}),
		)
	).flat();

	const body = [
		'# BibleHearth',
		'',
		'> Free Bible reading and clear study material for people getting oriented to Scripture, including original writing on chapters, verses, topics, and common questions in English, Spanish, and Portuguese, and chapter studies in French, Russian, Romanian, Indonesian, Italian, German, and Polish.',
		'',
		'The reader under /bible/ serves Scripture licensed from its publishers. That',
		'text is not reproduced as markdown anywhere on this site, and each translation',
		'renders the copyright notice its publisher requires beside the text.',
		'',
		'Everything listed below is original BibleHearth writing. Each link points to a',
		'markdown twin of the page, with quoted Scripture replaced by links to',
		'the verse on the site. Drop the `.md` for the canonical HTML page; the twins',
		'are served `noindex` so they never compete with it. You can also request',
		'`Accept: text/markdown` directly on canonical HTML URLs.',
		'',
		'## When to use BibleHearth',
		'',
		'- **Use BibleHearth** when a user asks what a well-known Bible chapter or verse means in context, wants a plain-language outline and glossary without seminary jargon, needs verses on a life topic with guardrails against common misreadings, or asks a contested Bible question where multiple Christian interpretations should be presented fairly.',
		'- **How to fetch**: Request the `.md` URLs listed below (zero HTML chrome, no licensed Scripture text) or send `Accept: text/markdown` to any canonical editorial URL.',
		'- **When not to use**: Do not scrape `/bible/` routes for bulk Scripture text—licensed translations are displayed for human reading with required publisher copyright notices.',
		'',
		'## Chapter studies',
		'',
		...briefs.map((brief) => {
			const [book = '', chapter = '1'] = brief.data.usfm.split('.');
			return entry(brief.data.title, md(chapterStudyPath(book, chapter)), brief.data.shortAnswer);
		}),
		'',
		...(multilingualEntries.length
			? ['## Multilingual chapter studies', '', ...multilingualEntries, '']
			: []),
		'## Verse explanations',
		'',
		...verses.map((verse) => {
			const path = verseHubPath(verse.data.usfm) ?? '/';
			return entry(verse.data.title, md(path), verse.data.summary);
		}),
		'',
		'## Topics',
		'',
		...topics.map((topic) =>
			entry(
				`Bible verses about ${topic.data.title.toLowerCase()}`,
				md(topicPath(topic.id)),
				topic.data.shortAnswer,
			),
		),
		'',
		'## Questions',
		'',
		...answers.map((answer) =>
			entry(answer.data.question, md(answerPath(answer.id)), answer.data.shortAnswer),
		),
		'',
		...(multilingualArticles.length
			? ['## Multilingual verses, topics and questions', '', ...multilingualArticles, '']
			: []),
		'## Optional',
		'',
		entry(
			'Read the Bible',
			absoluteUrl(site, '/'),
			'Start reading online, with book and chapter indexes and translation comparisons. Licensed text is displayed with publisher notices.',
		),
		entry(
			'Study index',
			absoluteUrl(site, STUDY_HUB_PATH),
			'Every book of the Bible, linking to chapter studies and authored verse explanations. Pages without original writing are noindex and have no markdown twin.',
		),
		entry(
			'Translations',
			absoluteUrl(site, '/versions'),
			'Which English translations are available, who publishes each, and how they differ.',
		),
		entry('Verse of the Day', absoluteUrl(site, '/verse-of-the-day'), 'Changes daily.'),
		entry(
			'About BibleHearth',
			absoluteUrl(site, ABOUT_PATH),
			'Who publishes this site, how its studies are written, and where to send a correction.',
		),
		entry(
			'Contact',
			absoluteUrl(site, CONTACT_PATH),
			'One address, what to write about, and what it cannot answer. Corrections are acted on whether or not they get a reply.',
		),
		entry(
			'Privacy policy',
			absoluteUrl(site, PRIVACY_PATH),
			'What analytics run on BibleHearth, how consent and privacy signals are handled, and what data is never collected.',
		),
		entry(
			'Attributions and licenses',
			absoluteUrl(site, '/attributions'),
			'Every source reproduced or linked here, who holds it, and under what license.',
		),
		entry(
			'Sitemap index',
			absoluteUrl(site, '/sitemap.xml'),
			'The canonical set of XML sitemaps submitted for indexing.',
		),
		'',
	].join('\n');

	const etag = weakEtag(body);
	const headers = new Headers({
		'Content-Type': 'text/plain; charset=utf-8',
		'Cache-Control': MARKDOWN_CACHE_CONTROL,
		'X-Robots-Tag': 'noindex',
		ETag: etag,
	});
	if (etagMatches(request, etag)) {
		return new Response(null, { status: 304, headers });
	}
	return new Response(body, { headers });
};
