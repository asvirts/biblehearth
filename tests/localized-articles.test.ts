import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { answerPath, listAnswers } from '../src/lib/answers';
import { localeVerseHubPath } from '../src/lib/bible/urls';
import { ARTICLE_LOCALES } from '../src/lib/i18n/article-locales';
import { buildPageContext, SITE_URL } from '../src/lib/page/context';
import { matchPage } from '../src/lib/page/routes';
import { listTopics, topicPath } from '../src/lib/topics';
import { listVerseBriefs } from '../src/lib/verse-briefs';
import { loadAnswerDetail } from '../src/loaders/editorial/AnswerDetail';
import { loadTopicDetail } from '../src/loaders/editorial/TopicDetail';
import { loadVerseHub } from '../src/loaders/readers/verse-hub';
import { dispatchResource } from '../src/resources/dispatch';
import { AnswerDetail } from '../src/views/editorial/AnswerDetail';
import { TopicDetail } from '../src/views/editorial/TopicDetail';
import { renderVerseHub } from '../src/views/readers/verse-hub';

const context = (path: string) =>
	buildPageContext(new Request(new URL(path, SITE_URL)), matchPage(path).params);
const slugs = (entries: { id: string }[]) => entries.map(({ id }) => id).sort();
const translated = ARTICLE_LOCALES.filter(({ code }) => code !== 'en');

/** Internal links that would drop a reader out of the language they are reading. */
function englishLinks(html: string) {
	return [...html.matchAll(/href="(\/(?:topics|answers|verse|study|bible|versions)[^"]*)"/g)].map(
		([, href]) => href,
	);
}

async function withoutPassages(run: () => Promise<void>) {
	const original = process.env.YVP_APP_KEY;
	process.env.YVP_APP_KEY = '';
	try {
		await run();
	} finally {
		if (original === undefined) delete process.env.YVP_APP_KEY;
		else process.env.YVP_APP_KEY = original;
	}
}

test('every English article exists in Spanish and Portuguese', async () => {
	const lists = [listTopics, listAnswers, listVerseBriefs] as const;
	for (const list of lists) {
		const english = slugs(await list());
		for (const locale of translated) {
			assert.deepEqual(slugs(await list(locale)), english, `${locale.code} ${list.name}`);
		}
	}
});

test('translated articles render in their language and link to each other', async () => {
	await withoutPassages(async () => {
		for (const locale of translated) {
			const pages = [
				...(await listTopics(locale)).map(({ id }) => ({
					path: topicPath(id, locale),
					paths: ARTICLE_LOCALES.map((other) => topicPath(id, other)),
					load: async (path: string) => TopicDetail(await loadTopicDetail(context(path))),
				})),
				...(await listAnswers(locale)).map(({ id }) => ({
					path: answerPath(id, locale),
					paths: ARTICLE_LOCALES.map((other) => answerPath(id, other)),
					load: async (path: string) => AnswerDetail(await loadAnswerDetail(context(path))),
				})),
				...(await listVerseBriefs(locale)).map(({ data }) => ({
					path: localeVerseHubPath(data.usfm, locale)!,
					paths: ARTICLE_LOCALES.map((other) => localeVerseHubPath(data.usfm, other)!),
					load: async (path: string) => renderVerseHub(await loadVerseHub(context(path))),
				})),
			];
			for (const { path, paths, load } of pages) {
				const { props } = (await load(path)) as { props: Record<string, any> };
				assert.equal(props.lang, locale.htmlLang, path);
				assert.equal(props.canonicalPath, path);
				assert.deepEqual(
					props.alternates.map((alt: { href: string }) => alt.href).sort(),
					[...paths].sort(),
					path,
				);
				assert.deepEqual(englishLinks(render(props.children)), [], path);
				const twin = await dispatchResource(new Request(new URL(path + '.md', SITE_URL)));
				assert.equal(twin.status, 200, path + '.md');
				assert.match(twin.headers.get('x-robots-tag') ?? '', /noindex/);
			}
		}
	});
});

test('languages without articles have no article pages', () => {
	for (const path of ['/fr/topics/anxiety', '/ru/answers/what-is-grace', '/ar/topics/anxiety']) {
		assert.equal(matchPage(path).kind, 'NotFound', path);
	}
});
