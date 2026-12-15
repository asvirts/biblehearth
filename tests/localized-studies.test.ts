import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import ChapterBriefBody from '../src/components/ChapterBriefBody';
import Footer from '../src/components/Footer';
import Header from '../src/components/Header';
import { LanguageLinks, pageMetadataElements } from '../src/components/PageLayout';
import { chapterBriefIndex, chapterStudyPath } from '../src/lib/commentary';
import { localeForCode } from '../src/lib/i18n/locales';
import { hubAlternates, hubPath } from '../src/lib/i18n/navigation';
import { studyTopics } from '../src/lib/i18n/study-topics';
import { buildPageContext, SITE_URL } from '../src/lib/page/context';
import { matchPage } from '../src/lib/page/routes';
import { loadLocalizedHub } from '../src/loaders/editorial/LocalizedHub';
import { GET as read } from '../src/resources/read';
import { LocalizedHub } from '../src/views/editorial/LocalizedHub';

const context = (path: string) =>
	buildPageContext(new Request(new URL(path, SITE_URL)), matchPage(path).params);
const languages = ['pt', 'es'] as const;

test('localized hubs have reciprocal navigation, metadata and a same-language reader fallback', async () => {
	for (const lang of languages) {
		const root = '/' + lang;
		const header = render(createElement(Header, { lang, activeNav: 'study' }));
		const footer = render(createElement(Footer, { lang }));
		for (const suffix of ['', '/study', '/topics', '/answers', '/versions']) {
			const path = root + suffix;
			assert.equal(matchPage(path).kind, suffix === '/versions' ? 'Versions' : 'LocalizedHub');
			assert.ok(header.includes('href="' + path + '"'));
			assert.ok(footer.includes('href="' + path + '"'));
			const alternates = hubAlternates(path);
			assert.deepEqual(
				alternates.map((alt) => alt.href),
				[suffix || '/', '/pt' + suffix, '/es' + suffix],
			);
			for (const { href } of alternates) assert.deepEqual(hubAlternates(href), alternates);
			const meta = render(
				pageMetadataElements({ lang, canonicalPath: path, title: 'Test', description: 'Test' }),
			);
			assert.ok(
				meta.includes('hrefLang="x-default" href="' + new URL(suffix || '/', SITE_URL).href + '"'),
			);
			const links = render(createElement(LanguageLinks, { lang, alternates }));
			for (const alt of alternates) {
				assert.equal(links.includes('href="' + alt.href + '"'), alt.hreflang !== lang);
			}
		}
		assert.doesNotMatch(footer, /href="\/(?:topics|answers|study|versions|verse-of-the-day)/);
		assert.equal((await read(context(root + '/read'))).headers.get('location'), root + '/versions');
	}
	assert.deepEqual(hubAlternates('/es/salmo/23'), []);
	assert.deepEqual(hubAlternates('/topics/anxiety'), []);
	assert.equal(hubPath('fr', '/study'), '/study');
});

test('study, topic and question directories lead to published writing and matching anchors', async () => {
	const lastVerse = new Map(
		Object.entries({
			'PSA.1': 6,
			'PSA.23': 6,
			'PSA.27': 14,
			'PSA.34': 22,
			'PSA.37': 40,
			'PSA.46': 11,
			'PSA.51': 19,
			'PSA.91': 16,
			'PSA.103': 22,
			'PSA.121': 8,
			'PSA.139': 24,
			'PRO.3': 35,
			'PRO.31': 31,
			'ECC.3': 22,
			'ISA.41': 29,
			'ISA.53': 12,
			'JER.29': 32,
			'MAT.5': 48,
			'MAT.6': 34,
			'MAT.7': 29,
			'JHN.3': 36,
			'JHN.14': 31,
			'JHN.15': 27,
			'ROM.8': 39,
			'ROM.12': 21,
			'1CO.13': 13,
			'1CO.15': 58,
			'GAL.5': 26,
			'EPH.6': 24,
			'PHP.4': 23,
			'REV.13': 18,
		}),
	);
	for (const lang of languages) {
		const locale = localeForCode(lang)!;
		const root = '/' + lang;
		const briefs = await chapterBriefIndex(locale);
		for (const [usfm, last] of lastVerse) {
			if (lang === 'es' && usfm === '1CO.13') continue;
			const brief = briefs.get(usfm);
			assert.ok(brief, lang + ' ' + usfm);
			let previous = 0;
			for (const { verses } of brief.data.outline) {
				const [first, end = first] = verses.split('-').map(Number);
				assert.equal(first, previous + 1, usfm + ' ' + verses);
				assert.ok(end! >= first!);
				previous = end!;
			}
			assert.equal(previous, last, usfm);
		}

		const hub = async (suffix: string) => {
			const model = await loadLocalizedHub(context(root + suffix));
			const page = LocalizedHub(model);
			assert.equal(page.props.lang, lang);
			assert.equal(page.props.canonicalPath, root + suffix);
			return render(page.props.children);
		};
		const home = await hub('');
		const studies = await hub('/study');
		const subjects = await hub('/topics');
		const questions = await hub('/answers');
		const published = new Set<string>();
		for (const [usfm, brief] of briefs) {
			const [book, chapter] = usfm.split('.');
			const href = chapterStudyPath(book!, chapter!, locale);
			published.add(href);
			for (const page of [home, studies]) assert.ok(page.includes('href="' + href + '"'), href);
			const topics = studyTopics(lang, brief.data.relatedTopics);
			assert.equal(topics.length, brief.data.relatedTopics.length, href);
			const body = render(
				createElement(ChapterBriefBody, {
					brief,
					locale,
					relatedTopics: topics,
					passages: new Map(),
					reference: usfm,
					firstSourceAnchor: null,
				}),
			);
			assert.doesNotMatch(body, /href="\/(?:verse|topics)\//);
			for (const topic of topics) {
				assert.ok(body.includes('href="' + topic.href + '"'));
				const section = subjects.split('id="' + topic.slug + '"')[1]?.split('</section>')[0];
				assert.ok(section?.includes('href="' + href + '"'), topic.href + ' → ' + href);
			}
			brief.data.faqs.forEach((_, index) => {
				const id = 'question-' + (index + 1);
				assert.ok(questions.includes('href="' + href + '#' + id + '"'));
				assert.ok(body.includes('id="' + id + '"'));
			});
		}
		for (const brief of briefs.values()) {
			for (const [, link] of (brief.body ?? '').matchAll(/\]\((\/[^)]+)\)/g)) {
				assert.ok(published.has(link!), brief.id + ' → ' + link);
			}
		}
	}
});

test('switcher and related links stay on real studies when the passage is unavailable', async () => {
	const original = process.env.YVP_APP_KEY;
	process.env.YVP_APP_KEY = '';
	try {
		const { loadStudyChapter } = await import('../src/loaders/readers/study-chapter');
		const { loadVersions } = await import('../src/loaders/readers/versions');
		const { dispatchResource } = await import('../src/resources/dispatch');
		const pages = await (await dispatchResource(context('/sitemap-pages.xml').request)).text();
		for (const lang of languages) {
			const root = '/' + lang;
			for (const suffix of ['', '/study', '/topics', '/answers', '/versions']) {
				assert.ok(pages.includes('<loc>' + SITE_URL.origin + root + suffix + '</loc>'));
			}
			const versions = context(root + '/versions');
			assert.equal((await loadVersions(versions)).status, 503);
			assert.ok(versions.response.headers.has('Retry-After'));
			const path = root + (lang === 'pt' ? '/joao/3' : '/juan/3');
			const ctx = context(path);
			const model = await loadStudyChapter(ctx);
			assert.equal(ctx.response.status, 200);
			assert.equal(model.indexable, true);
			assert.equal(model.canonicalPath, path);
			assert.deepEqual(
				new Set(model.alternates.map((alt) => alt.href)),
				new Set(['/john/3', '/es/juan/3', '/pt/joao/3']),
			);
			assert.ok(model.relatedStudies.length);
			assert.ok(
				model.relatedStudies.every(({ href }) => href.startsWith(root + '/') && href !== path),
			);
			const twin = await dispatchResource(context(path + '.md').request);
			assert.equal(twin.status, 200);
			assert.match(twin.headers.get('x-robots-tag') ?? '', /noindex/);
			assert.ok((await twin.text()).includes(SITE_URL.origin + root + '/topics#'));
		}
		const example = await loadStudyChapter(context('/pt/1corintios/13'));
		assert.equal(example.reference, '1 Coríntios 13');
		const links = render(
			createElement(LanguageLinks, { lang: 'pt', alternates: example.alternates }),
		);
		assert.ok(links.includes('href="/1-corinthians/13"'));
		assert.doesNotMatch(links, /href="\/es\//);
	} finally {
		if (original === undefined) delete process.env.YVP_APP_KEY;
		else process.env.YVP_APP_KEY = original;
	}
});

test('localized book and recovery links stay within the requested language', async () => {
	const { loadStudyBook } = await import('../src/loaders/readers/study-book');
	const { renderStudyBook } = await import('../src/views/readers/study-book');
	const { renderNotFound } = await import('../src/views/readers/not-found');
	const { loadStudy } = await import('../src/loaders/editorial/Study');
	const { Study } = await import('../src/views/editorial/Study');
	const english = Study(await loadStudy(context('/study')));
	const englishLinks = render((english.props as { children: React.ReactNode }).children);
	for (const lang of languages) {
		const root = '/' + lang;
		const book = await loadStudyBook(context(root + '/salmo'));
		const links = render(renderStudyBook(book).props.children);
		assert.ok(book.chapters.length >= 5);
		assert.ok(
			book.chapters.every(({ brief, href }) => brief && links.includes('href="' + href + '"')),
		);
		assert.doesNotMatch(links, /tile-unwritten/);
		assert.ok(links.includes('href="' + root + '/versions"'));
		for (const path of ['/salmo/23', '/study']) {
			assert.ok(englishLinks.includes('href="' + root + path + '"'));
		}
		const missing = renderNotFound({ locale: book.locale });
		const error = render(missing.props.children);
		assert.ok(error.includes('href="' + root + '"'));
		assert.doesNotMatch(error, /Page not found|Back to BibleHearth/);
	}
});
