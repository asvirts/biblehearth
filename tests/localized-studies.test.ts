import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import ChapterBriefBody from '../src/components/ChapterBriefBody';
import Footer from '../src/components/Footer';
import Header from '../src/components/Header';
import { LanguageLinks, pageMetadataElements } from '../src/components/PageLayout';
import { listAnswers } from '../src/lib/answers';
import { bookStudyPath, chapterBriefIndex, chapterStudyPath } from '../src/lib/commentary';
import { localeForCode } from '../src/lib/i18n/locales';
import {
	hasLocalizedArticles,
	hubAlternates,
	hubPath,
	LOCALIZED_STUDY_LANGUAGES,
} from '../src/lib/i18n/navigation';
import { studyTopics } from '../src/lib/i18n/study-topics';
import { buildPageContext, SITE_URL } from '../src/lib/page/context';
import { listTopics } from '../src/lib/topics';
import { matchPage } from '../src/lib/page/routes';
import { loadLocalizedHub } from '../src/loaders/editorial/LocalizedHub';
import { GET as read } from '../src/resources/read';
import { LocalizedHub } from '../src/views/editorial/LocalizedHub';

const context = (path: string) =>
	buildPageContext(new Request(new URL(path, SITE_URL)), matchPage(path).params);
const languages = LOCALIZED_STUDY_LANGUAGES;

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
				[suffix || '/', ...languages.map((code) => '/' + code + suffix)],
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
	assert.equal(hubPath('fr', '/study'), '/fr/study');
	assert.equal(hubPath('ar', '/study'), '/study');
});

test('study, topic and question directories lead to published writing and matching anchors', async () => {
	// Every English study exists in every language, and its outline covers the
	// chapter as that language's Bible numbers it: these three count the heading of
	// a psalm as its first verse, or its first two.
	const english = await chapterBriefIndex();
	const headingVerses: Record<string, number> = { 'PSA.34': 1, 'PSA.46': 1, 'PSA.51': 2 };
	const countsHeadings = new Set(['fr', 'ru', 'de']);
	const lastOutlineVerse = (brief: { data: { outline: { verses: string }[] } }) =>
		Number(brief.data.outline.at(-1)!.verses.split('-').at(-1));
	for (const lang of languages) {
		const locale = localeForCode(lang)!;
		const root = '/' + lang;
		const briefs = await chapterBriefIndex(locale);
		const topicPages = new Set((await listTopics(locale)).map(({ id }) => id));
		const answerPages = new Set((await listAnswers(locale)).map(({ id }) => id));
		assert.equal(topicPages.size > 0, hasLocalizedArticles(lang), lang);
		for (const [usfm, original] of english) {
			const brief = briefs.get(usfm);
			assert.ok(brief, lang + ' ' + usfm);
			let previous = 0;
			for (const { verses } of brief.data.outline) {
				const [first, end = first] = verses.split('-').map(Number);
				assert.equal(first, previous + 1, usfm + ' ' + verses);
				assert.ok(end! >= first!);
				previous = end!;
			}
			const extra = countsHeadings.has(lang) ? (headingVerses[usfm] ?? 0) : 0;
			assert.equal(previous, lastOutlineVerse(original) + extra, lang + ' ' + usfm);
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
			const topics = studyTopics(lang, brief.data.relatedTopics, topicPages);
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
				if (published.has(link!)) continue;
				const [, kind, slug] = link!.match(/^\/[a-z]{2}\/(topics|answers)\/([^/]+)$/) ?? [];
				const written = kind === 'topics' ? topicPages : answerPages;
				assert.ok(slug && written.has(slug), brief.id + ' → ' + link);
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
			const path = chapterStudyPath('JHN', '3', localeForCode(lang)!);
			const ctx = context(path);
			const model = await loadStudyChapter(ctx);
			assert.equal(ctx.response.status, 200);
			assert.equal(model.indexable, true);
			assert.equal(model.canonicalPath, path);
			assert.deepEqual(
				new Set(model.alternates.map((alt) => alt.href)),
				new Set([
					'/john/3',
					...languages.map((code) => chapterStudyPath('JHN', '3', localeForCode(code)!)),
				]),
			);
			assert.ok(model.relatedStudies.length);
			assert.ok(
				model.relatedStudies.every(({ href }) => href.startsWith(root + '/') && href !== path),
			);
			const twin = await dispatchResource(context(path + '.md').request);
			assert.equal(twin.status, 200);
			assert.match(twin.headers.get('x-robots-tag') ?? '', /noindex/);
			assert.ok((await twin.text()).includes(SITE_URL.origin + root + (hasLocalizedArticles(lang) ? '/topics/' : '/topics#')));
		}
		const example = await loadStudyChapter(context('/pt/1corintios/13'));
		assert.equal(example.reference, '1 Coríntios 13');
		const links = render(
			createElement(LanguageLinks, { lang: 'pt', alternates: example.alternates }),
		);
		assert.ok(links.includes('href="/1-corinthians/13"'));
		assert.ok(links.includes('href="' + chapterStudyPath('1CO', '13', localeForCode('es')!) + '"'));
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
		const psalms = bookStudyPath('PSA', localeForCode(lang)!);
		const book = await loadStudyBook(context(psalms));
		const links = render(renderStudyBook(book).props.children);
		assert.ok(book.chapters.length >= 5);
		assert.ok(
			book.chapters.every(({ brief, href }) => brief && links.includes('href="' + href + '"')),
		);
		assert.doesNotMatch(links, /tile-unwritten/);
		assert.ok(links.includes('href="' + root + '/versions"'));
		assert.ok(englishLinks.includes('href="' + root + '/study"'));
		const missing = renderNotFound({ locale: book.locale });
		const error = render(missing.props.children);
		assert.ok(error.includes('href="' + root + '"'));
		assert.doesNotMatch(error, /Page not found|Back to BibleHearth/);
	}
});
