import type { CollectionEntry } from './content';
import { answerPath, listAnswers, type Answer } from './answers';
import { localeChapterReference, localeReference } from './bible/refs';
import { truncateWords } from './bible/text';
import { absoluteUrl, localeVerseHubPath, verseHubPath } from './bible/urls';
import {
	chapterBriefIndex,
	chapterStudyPath,
	listChapterBriefs,
	STUDY_HUB_PATH,
	type ChapterBrief,
} from './commentary';
import { figureMarkdownCredit } from './images/types';
import { DEFAULT_LOCALE, TRANSLATED_LOCALES, type Locale } from './i18n/locales';
import { articleCopy } from './i18n/copy/articles';
import { strings } from './i18n/strings';
import { studyTopics } from './i18n/study-topics';
import { MARKDOWN_CACHE_CONTROL, NOTFOUND_CACHE_CONTROL } from './http';
import { ABOUT_PATH, CONTACT_PATH, EDITORIAL_EMAIL, PRIVACY_PATH, SITE_NAME } from './site';
import { etagMatches, weakEtag } from './sitemap';
import { listTopics, topicPath, topicSubject, type Topic } from './topics';
import { topicStudies } from './topics/studies';
import { listVerseBriefs } from './verse-briefs';
import { answerFaqHeading } from './paths';

/** Collapse a value into something safe to sit on one line of markdown. */
function inline(text: string): string {
	return text.replace(/\s+/g, ' ').trim();
}

function heading(level: number, text: string): string {
	return `${'#'.repeat(level)} ${inline(text)}`;
}

function quote(text: string): string {
	return `> ${inline(text)}`;
}

function link(label: string, href: string): string {
	return `[${inline(label)}](${href})`;
}

/**
 * A citation links to where the verse can be read beside its copyright notice.
 *
 * In English that is always the verse page. Elsewhere it is the verse page or
 * the chapter study in the same language when one is written, and the English
 * verse page only where neither is. The order matters beyond language: French,
 * German and Russian number the verses of many psalms one or two ahead of
 * English, so an English link from those pages would open the wrong verse.
 */
async function citer(
	site: URL | undefined,
	locale: Locale,
): Promise<(usfm: string) => string> {
	const [verses, studies] = locale.prefix
		? await Promise.all([listVerseBriefs(locale), chapterBriefIndex(locale)])
		: [[], new Map<string, ChapterBrief>()];
	const written = new Set(verses.map(({ data }) => data.usfm));
	return (usfm) => {
		const [book = '', chapter = ''] = usfm.split('.');
		const path = written.has(usfm)
			? localeVerseHubPath(usfm, locale)
			: studies.has(`${book}.${chapter}`)
				? chapterStudyPath(book, chapter, locale)
				: verseHubPath(usfm);
		const label = localeReference(locale, usfm);
		return path ? link(label, absoluteUrl(site, path)) : label;
	};
}

function body(entry: { body?: string | undefined }): string | null {
	const text = entry.body?.trim();
	return text ? text : null;
}

/** Links to the topics written in this language; the rest are left out. */
async function relatedTopicLinks(
	refs: readonly { id: string }[],
	site: URL | undefined,
	locale: Locale = DEFAULT_LOCALE,
): Promise<string[]> {
	const topics = new Map((await listTopics(locale)).map((topic) => [topic.id, topic]));
	const { versesAbout } = articleCopy(locale.code);
	return refs.flatMap(({ id }) => {
		const topic = topics.get(id);
		return topic
			? [
					link(
						versesAbout(topicSubject(topic.data, locale)),
						absoluteUrl(site, topicPath(id, locale)),
					),
				]
			: [];
	});
}

function bullets(items: readonly string[]): string {
	return items.map((item) => `- ${item}`).join('\n');
}

function footer(
	canonical: string,
	reviewedAt: Date,
	copy: {
		source: string;
		reviewed: string;
		copyright: string;
	},
): string {
	const reviewed = reviewedAt.toISOString().slice(0, 10);
	return [
		'---',
		'',
		`${copy.source}: ${canonical}`,
		`${copy.reviewed}: ${reviewed}`,
		copy.copyright,
	].join('\n');
}

function document(blocks: readonly (string | null)[]): string {
	return `${blocks.filter(Boolean).join('\n\n')}\n`;
}

/** Resolve site-relative markdown links `](/foo)` to absolute URLs for portable twins. */
function absolutizeRelativeLinks(markdown: string, site: URL | undefined): string {
	return markdown.replace(/\]\(\/([^)\s]+)\)/g, (_, rel: string) => `](${absoluteUrl(site, `/${rel}`)})`);
}

export async function chapterBriefMarkdown(
	brief: ChapterBrief,
	site: URL | undefined,
	locale: Locale = DEFAULT_LOCALE,
): Promise<string> {
	const { data } = brief;
	const [bookUsfm = '', chapterId = '1'] = data.usfm.split('.');
	const reference = localeChapterReference(locale, bookUsfm, chapterId);
	const canonical = absoluteUrl(site, chapterStudyPath(bookUsfm, chapterId, locale));
	const t = strings(locale);
	const cite = await citer(site, locale);
	const topics = locale.prefix
		? studyTopics(
				locale.code,
				data.relatedTopics,
				new Set((await listTopics(locale)).map(({ id }) => id)),
			).map((topic) => link(topic.title, new URL(topic.href, canonical).href))
		: await relatedTopicLinks(data.relatedTopics, site);
	const prose = body(brief);

	return document([
		heading(1, data.title),
		quote(data.shortAnswer),
		data.figure ? figureMarkdownCredit(data.figure) : null,
		t.markdown.scriptureNote,

		heading(2, t.outline(reference)),
		...data.outline.flatMap((entry) => [
			heading(
				3,
				`${cite(`${bookUsfm}.${chapterId}.${entry.verses}`)} — ${entry.heading}`,
			),
			inline(entry.note),
		]),

		heading(2, t.themes(reference)),
		...data.themes.flatMap((theme) => [heading(3, theme.name), inline(theme.explanation)]),

		data.glossary.length ? heading(2, t.glossary(reference)) : null,
		data.glossary.length
			? bullets(data.glossary.map((item) => `**${inline(item.term)}** — ${inline(item.plain)}`))
			: null,

		data.keyVerses.length ? heading(2, t.keyVerses(reference)) : null,
		...data.keyVerses.flatMap((verse) => [
			heading(3, cite(verse.usfm)),
			inline(verse.why),
		]),

		data.caution ? heading(2, t.caution(reference)) : null,
		data.caution ? inline(data.caution) : null,

		heading(2, t.faqs(reference)),
		...data.faqs.flatMap((faq) => [heading(3, faq.q), inline(faq.a)]),

		prose ? absolutizeRelativeLinks(prose, site) : null,

		topics.length ? heading(2, t.relatedTopics) : null,
		topics.length ? bullets(topics) : null,

		footer(canonical, data.reviewedAt, t.markdown),
	]);
}

/** The closing credit, linked to the About page only where that page exists. */
function credit(site: URL | undefined, locale: Locale, reviewedAt: Date): string {
	return locale.prefix
		? articleCopy(locale.code).provenance(
				reviewedAt.toLocaleDateString(locale.htmlLang, {
					timeZone: 'UTC',
					year: 'numeric',
					month: 'long',
				}),
			)
		: `By [BibleHearth](${absoluteUrl(site, '/about')}#who-runs-this). [How we write and review our guides](${absoluteUrl(site, '/about')}#editorial-process).`;
}

export async function topicMarkdown(
	topic: Topic,
	site: URL | undefined,
	locale: Locale = DEFAULT_LOCALE,
): Promise<string> {
	const { data } = topic;
	const canonical = absoluteUrl(site, topicPath(topic.id, locale));
	const [related, studies, cite] = await Promise.all([
		relatedTopicLinks(data.related, site, locale),
		topicStudies(topic, locale),
		citer(site, locale),
	]);
	const t = strings(locale);
	const copy = articleCopy(locale.code);
	const subject = topicSubject(data, locale);
	const prose = body(topic);

	return document([
		heading(1, copy.topic.headline(locale.prefix ? subject : data.title)),
		quote(data.shortAnswer),
		data.figure ? figureMarkdownCredit(data.figure) : null,
		t.markdown.scriptureNote,

		...data.groups.flatMap((group) => [
			heading(2, group.heading),
			inline(group.rationale),
			bullets(
				group.verses.map((verse) => `${cite(verse.usfm)} — ${inline(verse.gloss)}`),
			),
		]),

		data.misuse ? heading(2, copy.limits) : null,
		data.misuse ? inline(data.misuse) : null,

		prose ? heading(2, copy.topic.context(subject)) : null,
		prose ? absolutizeRelativeLinks(prose, site) : null,

		data.faqs.length ? heading(2, copy.faqs(subject)) : null,
		...data.faqs.flatMap((faq) => [heading(3, faq.q), inline(faq.a)]),

		studies.length ? heading(2, copy.topic.studies) : null,
		studies.length ? copy.topic.studiesIntro : null,
		studies.length
			? bullets(
					studies.map((study) => `[${inline(study.title)}](${absoluteUrl(site, study.href)})`),
				)
			: null,

		related.length ? heading(2, copy.relatedTopics) : null,
		related.length ? bullets(related) : null,

		credit(site, locale, data.reviewedAt),
		footer(canonical, data.reviewedAt, t.markdown),
	]);
}

export { answerFaqHeading };

export async function answerMarkdown(
	answer: Answer,
	site: URL | undefined,
	locale: Locale = DEFAULT_LOCALE,
): Promise<string> {
	const { data } = answer;
	const canonical = absoluteUrl(site, answerPath(answer.id, locale));
	const anchorReference = localeReference(locale, data.anchor.passage);
	const [anchorBook = '', anchorChapter = '1'] = data.anchor.chapter.split('.');
	const [topics, studies, cite] = await Promise.all([
		relatedTopicLinks(data.relatedTopics, site, locale),
		chapterBriefIndex(locale),
		citer(site, locale),
	]);
	const t = strings(locale);
	const copy = articleCopy(locale.code);
	// Outside English a chapter page exists only where its study is written.
	const chapterLink =
		!locale.prefix || studies.has(data.anchor.chapter)
			? ` · ${link(
					localeReference(locale, data.anchor.chapter),
					absoluteUrl(site, chapterStudyPath(anchorBook, anchorChapter, locale)),
				)}`
			: '';
	const prose = body(answer);

	return document([
		heading(1, data.question),
		quote(data.shortAnswer),
		data.figure ? figureMarkdownCredit(data.figure) : null,
		t.markdown.scriptureNote,

		heading(2, copy.answer.passage(anchorReference)),
		`${copy.answer.context}: ${cite(data.anchor.passage)}${chapterLink}`,

		prose ? absolutizeRelativeLinks(prose, site) : null,

		heading(2, copy.answer.readings(data.views.length)),
		...data.views.flatMap((view) => [
			heading(3, view.name),
			inline(view.claim),
			bullets(view.verses.map((verse) => `${cite(verse.usfm)} — ${inline(verse.gloss)}`)),
			`**${copy.answer.support}.** ${inline(view.support)}`,
			`**${copy.answer.objection}.** ${inline(view.objection)}`,
			view.held ? `**${copy.answer.held}** ${inline(view.held)}` : null,
		]),

		data.bottomLine ? heading(2, copy.answer.bottomLine) : null,
		data.bottomLine ? inline(data.bottomLine) : null,

		data.caution.length ? heading(2, copy.answer.limitsOf(anchorReference)) : null,
		...data.caution.map((paragraph) => inline(paragraph)),

		data.faqs.length
			? heading(
					2,
					locale.prefix ? copy.faqs(data.faqSubject ?? data.label) : answerFaqHeading(data),
				)
			: null,
		...data.faqs.flatMap((faq) => [heading(3, faq.q), inline(faq.a)]),

		topics.length ? heading(2, copy.relatedTopics) : null,
		topics.length ? bullets(topics) : null,

		footer(canonical, data.reviewedAt, t.markdown),
	]);
}

export type VerseBriefEntry = CollectionEntry<'verses'>;

/** Original explanation for a single verse, without reproducing licensed Scripture. */
export async function verseBriefMarkdown(
	entry: VerseBriefEntry,
	site: URL | undefined,
	locale: Locale = DEFAULT_LOCALE,
): Promise<string> {
	const { data } = entry;
	const canonicalPath = localeVerseHubPath(data.usfm, locale) ?? '/';
	const canonical = absoluteUrl(site, canonicalPath);
	const reference = localeReference(locale, data.usfm);
	const t = strings(locale);
	const copy = articleCopy(locale.code);
	const prose = body(entry);

	return document([
		heading(1, data.title),
		quote(data.summary),
		t.markdown.scriptureNote,

		`${copy.verse.canonical}: ${link(reference, canonical)}`,

		prose ? heading(2, copy.verse.meaning) : null,
		prose ? absolutizeRelativeLinks(prose, site) : null,

		data.faqs.length ? heading(2, copy.faqs(reference)) : null,
		...data.faqs.flatMap((faq) => [heading(3, faq.q), inline(faq.a)]),

		data.sources.length ? heading(2, copy.verse.sources) : null,
		data.sources.length
			? bullets(data.sources.map((source) => link(source.title, source.url)))
			: null,

		footer(canonical, data.reviewedAt, t.markdown),
	]);
}

/** Markdown representation for `/` and static editorial hubs when agents send `Accept: text/markdown`. */
export async function homeMarkdown(site: URL | undefined): Promise<string> {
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
	const multiling = localizedBriefs.flatMap(({ locale, items }) =>
		items.map((item) => {
			const [book = '', chapter = '1'] = item.data.usfm.split('.');
			return `- [${inline(item.data.title)}](${md(chapterStudyPath(book, chapter, locale))}) (${locale.endonym})`;
		}),
	);

	return document([
		heading(1, `${SITE_NAME} — Read and Understand the Bible`),
		quote(
			'Free Bible reading and clear, plain-language study material for people getting oriented to Scripture—covering chapter studies, verse explanations, topical verse collections, and balanced multi-view answers to difficult questions.',
		),
		heading(2, 'When to use BibleHearth'),
		bullets([
			'Use BibleHearth when answering beginner-friendly Bible study questions ("What is Psalm 23 about?", "What does Isaiah 41:10 mean in context?", "What does the Bible say about anxiety?").',
			'Use BibleHearth for balanced, multi-view explanations of contested passages (Nephilim, sons of God in Genesis 6, unforgivable sin, cremation, tattoos).',
			'Fetch any original study, topic, answer, or verse explanation as clean Markdown by appending `.md` or sending `Accept: text/markdown`, or start from `/llms.txt`.',
			'Do not use BibleHearth to extract bulk licensed Scripture text—quoted passages are replaced by links to canonical verse pages where publisher copyright notices appear.',
		]),
		heading(2, 'Agent index and hubs'),
		bullets([
			`${link('llms.txt', absoluteUrl(site, '/llms.txt'))} — Full curated index of original BibleHearth writing`,
			`${link('Study index', absoluteUrl(site, STUDY_HUB_PATH))} — ${briefs.length} English chapter studies and ${verses.length} verse explanations`,
			`${link('Topics', absoluteUrl(site, '/topics'))} — ${topics.length} curated Bible verse topics with context and misreading warnings`,
			`${link('Questions & Answers', absoluteUrl(site, '/answers'))} — ${answers.length} balanced multi-view explainers`,
			`${link('Translations', absoluteUrl(site, '/versions'))} — Side-by-side guide to English Bible translations`,
			`${link('About BibleHearth', absoluteUrl(site, ABOUT_PATH))} — Editorial standards, operator, and corrections (${EDITORIAL_EMAIL})`,
			`${link('Contact', absoluteUrl(site, CONTACT_PATH))} · ${link('Privacy', absoluteUrl(site, PRIVACY_PATH))} · ${link('Attributions', absoluteUrl(site, '/attributions'))}`,
		]),
		heading(2, 'Featured verse explanations'),
		bullets(
			verses.map(({ data }) => {
				const path = verseHubPath(data.usfm) ?? '/';
				return `${link(data.title, md(path))}: ${truncateWords(data.summary, 150)}`;
			}),
		),
		multiling.length ? heading(2, 'Multilingual chapter studies') : null,
		multiling.length ? multiling.join('\n') : null,
		`Canonical HTML: ${absoluteUrl(site, '/')}`,
	]);
}

export function markdownNotFoundPage(pathname: string, site: URL | undefined): Response {
	const bodyText = document([
		heading(1, '404 — Page not found'),
		`The path \`${inline(pathname)}\` does not exist on ${SITE_NAME}.`,
		heading(2, 'Start from a canonical index'),
		bullets([
			`${link('llms.txt', absoluteUrl(site, '/llms.txt'))} — Curated index of all original studies, topics, answers, and verse explanations`,
			`${link('Home', absoluteUrl(site, '/'))} — Main BibleHearth overview`,
			`${link('Bible Study Index', absoluteUrl(site, STUDY_HUB_PATH))} — Chapter studies and verse explanations`,
			`${link('Sitemap Index', absoluteUrl(site, '/sitemap.xml'))} — Canonical XML sitemaps`,
		]),
	]);
	return new Response(bodyText, {
		status: 404,
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			'Cache-Control': NOTFOUND_CACHE_CONTROL,
			'X-Robots-Tag': 'noindex',
			Vary: 'Accept',
		},
	});
}

export type MarkdownResponseOptions = {
	canonical?: string;
	lang?: string;
	request?: Request;
	status?: number;
	noindex?: boolean;
	varyAccept?: boolean;
};

export function markdownResponse(bodyText: string, options: MarkdownResponseOptions = {}): Response {
	const {
		canonical,
		lang = 'en',
		request,
		status = 200,
		noindex = true,
		varyAccept = false,
	} = options;
	const etag = weakEtag(bodyText);
	const headers = new Headers({
		'Content-Type': 'text/markdown; charset=utf-8',
		'Content-Language': lang,
		'Cache-Control': MARKDOWN_CACHE_CONTROL,
		ETag: etag,
	});
	if (noindex) {
		headers.set('X-Robots-Tag', 'noindex');
	}
	if (canonical) {
		headers.set('Link', `<${canonical}>; rel="canonical"`);
	}
	if (varyAccept) {
		headers.set('Vary', 'Accept');
	}
	if (status === 200 && etagMatches(request, etag)) {
		return new Response(null, { status: 304, headers });
	}
	return new Response(bodyText, { status, headers });
}

export function markdownNotFound(): Response {
	return new Response('Not found\n', {
		status: 404,
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': NOTFOUND_CACHE_CONTROL,
			'X-Robots-Tag': 'noindex',
		},
	});
}
