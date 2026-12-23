import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { dispatchResource } from '../src/resources/dispatch';
import { matchPage } from '../src/lib/page/routes';
import { negotiateMarkdown } from '../src/lib/page/server';
import { sanitizePassageHtml } from '../src/lib/bible/sanitize';
import { articleJsonLd, graphJsonLd, sitePageJsonLd } from '../src/lib/seo';
import { answerFaqHeading } from '../src/lib/paths';
import { listAnswers } from '../src/lib/answers';
import { listVerseBriefs } from '../src/lib/verse-briefs';
import { ARTICLE_LOCALES } from '../src/lib/i18n/article-locales';
import { DEFAULT_LOCALE, localeForCode, type Locale } from '../src/lib/i18n/locales';
import { RouteControl } from '../src/lib/page/navigation';
import type { PageContext } from '../src/lib/page/types';

const origin = 'https://biblehearth.online';
const site = new URL(origin);
const getResource = (path: string, init?: RequestInit) =>
	dispatchResource(new Request(`${origin}${path}`, init));

function pageContext(path: string, params: Record<string, string> = {}, locale: Locale = DEFAULT_LOCALE): PageContext {
	const url = new URL(path, site);
	return {
		params,
		url,
		site,
		locals: { locale, localePath: path },
		request: new Request(url),
		response: { status: 200, headers: new Headers() },
		redirect(target, status = 302): never {
			throw new RouteControl(status, target);
		},
		notFound(): never {
			throw new RouteControl(404);
		},
	};
}

test('Hubs, articles and resources reject unsupported locale prefixes with 404', async () => {
	for (const path of [
		'/ar',
		'/ar/study',
		'/es-es/topics',
		'/fr/topics/anxiety',
		'/pt-pt/answers',
		'/de/answers/nephilim-in-the-bible',
		'/ar/versions',
		'/es/about',
		'/es/privacy',
	]) {
		const matched = matchPage(path);
		assert.equal(matched.kind, 'NotFound', `${path} should 404`);
	}
	for (const path of ['/es/llms.txt', '/pt/sitemap.xml', '/es/sitemap-topics.xml']) {
		const response = await getResource(path);
		assert.equal(response.status, 404, `${path} should 404`);
		assert.equal(response.headers.get('x-robots-tag'), 'noindex', `${path} noindex`);
	}
});

test('leading-zero chapters and verses return 404 across HTML and Markdown', async () => {
	const { loadStudyChapter } = await import('../src/loaders/readers/study-chapter');
	const { loadVerseHub } = await import('../src/loaders/readers/verse-hub');
	await assert.rejects(
		loadStudyChapter(pageContext('/psalms/028', { book: 'psalms', chapter: '028' })),
		(err: unknown) => err instanceof RouteControl && err.status === 404,
	);
	await assert.rejects(
		loadVerseHub(pageContext('/verse/john/03/16', { book: 'john', chapter: '03', verse: '16' })),
		(err: unknown) => err instanceof RouteControl && err.status === 404,
	);
	assert.equal((await getResource('/psalms/028.md')).status, 404);
	assert.equal((await getResource('/verse/isaiah/041/10.md')).status, 404);
});

test('canonical redirects normalize Spanish plural salmos, mixed-case locales/verses, and commentary aliases in 1 hop', async () => {
	assert.throws(
		() => matchPage('/zh-TW/bible/cuvs'),
		(err: unknown) =>
			err instanceof RouteControl && err.status === 301 && err.location === '/zh-tw/bible/cuvs',
	);

	assert.throws(
		() => matchPage('/commentary/psa/28'),
		(err: unknown) =>
			err instanceof RouteControl && err.status === 301 && err.location === '/psalms/28',
	);

	const { loadStudyChapter } = await import('../src/loaders/readers/study-chapter');
	const es = localeForCode('es')!;
	await assert.rejects(
		loadStudyChapter(pageContext('/es/salmos/91', { book: 'salmos', chapter: '91' }, es)),
		(err: unknown) =>
			err instanceof RouteControl && err.status === 301 && err.location === '/es/salmo/91',
	);

	const { loadVerseHub } = await import('../src/loaders/readers/verse-hub');
	await assert.rejects(
		loadVerseHub(pageContext('/verse/John/3/16', { book: 'John', chapter: '3', verse: '16' })),
		(err: unknown) =>
			err instanceof RouteControl && err.status === 301 && err.location === '/verse/john/3/16',
	);
});

test('Accept: text/markdown negotiation returns Markdown for home and 404 with Vary: Accept', async () => {
	const homeCtx = pageContext('/');
	homeCtx.request = new Request(`${origin}/`, {
		headers: { accept: 'text/markdown, text/html;q=0.5' },
	});
	const homeRes = await negotiateMarkdown({ kind: 'Home', params: {} }, homeCtx);
	assert.ok(homeRes);
	assert.equal(homeRes.status, 200);
	assert.match(homeRes.headers.get('content-type') ?? '', /^text\/markdown/);
	assert.match(homeRes.headers.get('vary') ?? '', /Accept/i);
	assert.equal(homeRes.headers.get('link'), `<${origin}/>; rel="canonical"`);
	assert.match(await homeRes.text(), /# BibleHearth/);

	const missCtx = pageContext('/definitely-not-a-page');
	missCtx.request = new Request(`${origin}/definitely-not-a-page`, {
		headers: { accept: 'text/markdown' },
	});
	const missRes = await negotiateMarkdown({ kind: 'NotFound', params: {} }, missCtx);
	assert.ok(missRes);
	assert.equal(missRes.status, 404);
	assert.match(missRes.headers.get('content-type') ?? '', /^text\/markdown/);
	assert.equal(missRes.headers.get('x-robots-tag'), 'noindex');
	assert.match(missRes.headers.get('vary') ?? '', /Accept/i);
});

test('verse Markdown twins serve original noindex Markdown with Link canonical and ETag 304', async () => {
	const res = await getResource('/verse/isaiah/41/10.md');
	assert.equal(res.status, 200);
	assert.equal(res.headers.get('x-robots-tag'), 'noindex');
	assert.equal(res.headers.get('link'), `<${origin}/verse/isaiah/41/10>; rel="canonical"`);
	const etag = res.headers.get('etag');
	assert.ok(etag);
	const body = await res.text();
	assert.match(body, /Isaiah 41:10/);
	assert.match(body, /Common questions/i);

	const cached = await getResource('/verse/isaiah/41/10.md', {
		headers: { 'if-none-match': etag },
	});
	assert.equal(cached.status, 304);

	assert.equal((await getResource('/verse/psalms/28/1.md')).status, 404);
});

test('llms.txt includes usage guidance, verse explanations, multilingual studies, and clean word boundaries', async () => {
	const res = await getResource('/llms.txt');
	assert.equal(res.status, 200);
	assert.equal(res.headers.get('x-robots-tag'), 'noindex');
	const etag = res.headers.get('etag');
	assert.ok(etag);
	const text = await res.text();
	assert.match(text, /## When to use BibleHearth/);
	assert.match(text, /## Verse explanations/);
	assert.match(text, /## Multilingual chapter studies/);
	assert.match(text, /\/verse\/isaiah\/41\/10\.md/);
	assert.match(text, /\/es\/salmo\/91\.md/);
	assert.match(text, /\/pt\/salmo\/91\.md/);
	assert.match(text, /\/privacy/);
	// No trailing ellipses cutting inside a word (previously raw slice(0, 160) cut mid-word).
	assert.doesNotMatch(text, /,\s+wor…/);
	assert.doesNotMatch(text, /\b[a-z]+…[a-z]/i);

	const notModified = await getResource('/llms.txt', { headers: { 'if-none-match': etag } });
	assert.equal(notModified.status, 304);
});

test('sitemaps omit zero-brief books and unbriefed verse hubs, and include reciprocal hreflangs', async () => {
	const commentaryXml = await (await getResource('/sitemap-commentary.xml')).text();
	assert.ok(commentaryXml.includes(`<loc>${origin}/psalms</loc>`));
	assert.ok(!commentaryXml.includes(`<loc>${origin}/exodus</loc>`));
	assert.ok(commentaryXml.includes(`hreflang="es" href="${origin}/es/salmo/91"`));
	assert.ok(commentaryXml.includes(`hreflang="pt" href="${origin}/pt/salmo/91"`));
	assert.ok(commentaryXml.includes(`hreflang="x-default" href="${origin}/psalms/91"`));

	const versesXml = await (await getResource('/sitemap-verses.xml')).text();
	const verseCount = (versesXml.match(/<url>/g) ?? []).length;
	const expectedVerseCount = (
		await Promise.all(ARTICLE_LOCALES.map((locale) => listVerseBriefs(locale)))
	).flat().length;
	assert.equal(verseCount, expectedVerseCount);
	assert.ok(verseCount >= 21);
	assert.ok(versesXml.includes(`<loc>${origin}/verse/isaiah/41/10</loc>`));
	assert.ok(versesXml.includes(`<loc>${origin}/verse/jeremiah/29/11</loc>`));
	assert.ok(versesXml.includes(`<loc>${origin}/verse/john/3/16</loc>`));
	assert.ok(!versesXml.includes(`<loc>${origin}/verse/psalms/28/1</loc>`));
});

test('zero-brief English book pages are noindex while briefed books are indexable with alternates', async () => {
	const { loadStudyBook } = await import('../src/loaders/readers/study-book');
	const exodus = await loadStudyBook(pageContext('/exodus', { book: 'exodus' }));
	assert.equal(exodus.indexable, false);

	const psalms = await loadStudyBook(pageContext('/psalms', { book: 'psalms' }));
	assert.equal(psalms.indexable, true);
	assert.ok(psalms.alternates.some((alt) => alt.hreflang === 'es' && alt.href === '/es/salmo'));
	assert.ok(psalms.alternates.some((alt) => alt.hreflang === 'pt' && alt.href === '/pt/salmo'));
});

test('graphJsonLd resolves #organization references and articleJsonLd types citation authors accurately', () => {
	const contactPage = sitePageJsonLd({
		site,
		path: '/contact',
		type: 'ContactPage',
		name: 'Contact BibleHearth',
		description: 'Contact editorial inbox.',
	});
	const graph = graphJsonLd(site, [contactPage]);
	assert.ok(graph);
	assert.equal(graph['@context'], 'https://schema.org');
	const nodes = graph['@graph'] as Record<string, unknown>[];
	const org = nodes.find((node) => node['@type'] === 'Organization');
	assert.ok(org);
	assert.equal(org['@id'], `${origin}/#organization`);
	assert.ok(org.founder);
	assert.ok(org.contactPoint);

	const article = articleJsonLd({
		site,
		path: '/psalms/28',
		headline: 'Psalm 28',
		description: 'Summary',
		inLanguage: 'en',
		datePublished: new Date('2026-08-20T00:00:00Z'),
		dateModified: new Date('2026-08-20T00:00:00Z'),
		citation: [
			{ name: 'Tyndale Open Study Notes', author: 'Tyndale House Publishers' },
			{ name: 'JFB', author: 'Robert Jamieson, A. R. Fausset, and David Brown' },
		],
	});
	const citations = article.citation as { author: unknown }[];
	assert.deepEqual(citations[0]?.author, {
		'@type': 'Organization',
		name: 'Tyndale House Publishers',
	});
	assert.deepEqual(citations[1]?.author, [
		{ '@type': 'Person', name: 'Robert Jamieson' },
		{ '@type': 'Person', name: 'A. R. Fausset' },
		{ '@type': 'Person', name: 'David Brown' },
	]);
});

test('answer FAQ headings are grammatical and passage sanitizer demotes h1-h6', async () => {
	const answers = await listAnswers();
	for (const entry of answers) {
		const heading = answerFaqHeading(entry.data);
		assert.doesNotMatch(heading, /\bthe\s+the\b/i, entry.id);
		assert.doesNotMatch(heading, /\babout the cremation\b/i, entry.id);
		assert.doesNotMatch(heading, /\babout the tattoos\b/i, entry.id);
	}

	const sanitized = sanitizePassageHtml('<h1>Heading</h1><h3>Sub</h3><p>Verse text</p>');
	assert.doesNotMatch(sanitized, /<h[1-6]\b/i);
	assert.match(sanitized, /<p>Heading<\/p><p>Sub<\/p><p>Verse text<\/p>/);
});

test('notFound preserves localized htmlLang and RTL direction', async () => {
	const { loadNotFound } = await import('../src/loaders/readers/not-found');
	const { renderNotFound } = await import('../src/views/readers/not-found');
	const ar = localeForCode('ar')!;
	const model = await loadNotFound(pageContext('/ar/nope', {}, ar));
	const element = renderNotFound(model);
	assert.equal(element.props.lang, 'ar');
	assert.equal(element.props.dir, 'rtl');
	assert.equal(element.props.noindex, true);
});

test('verse-hub sets indexability and markdown twin flag strictly from brief presence', async () => {
	const previousKey = process.env.YVP_APP_KEY;
	process.env.YVP_APP_KEY = '';
	try {
		const { loadVerseHub } = await import('../src/loaders/readers/verse-hub');
		const { renderVerseHub } = await import('../src/views/readers/verse-hub');

		const briefedModel = await loadVerseHub(
			pageContext('/verse/isaiah/41/10', { book: 'isaiah', chapter: '41', verse: '10' }),
		);
		const briefedPage = renderVerseHub(briefedModel);
		assert.equal(briefedPage.props.noindex, false);
		assert.equal(briefedPage.props.markdown, true);
		const briefedHtml = renderToStaticMarkup(briefedPage.props.children as React.ReactElement);
		assert.match(briefedHtml, /Common questions about Isaiah 41:10/);

		const unbriefedModel = await loadVerseHub(
			pageContext('/verse/psalms/28/1', { book: 'psalms', chapter: '28', verse: '1' }),
		);
		const unbriefedPage = renderVerseHub(unbriefedModel);
		assert.equal(unbriefedPage.props.noindex, true);
		assert.equal(unbriefedPage.props.markdown, false);
		assert.equal(unbriefedPage.props.canonicalPath, undefined);
	} finally {
		if (previousKey === undefined) delete process.env.YVP_APP_KEY;
		else process.env.YVP_APP_KEY = previousKey;
	}
});
