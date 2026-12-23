import type {
	GetServerSidePropsContext,
	GetServerSidePropsResult,
	NextApiRequest,
	NextApiResponse,
} from 'next';
import type { IncomingMessage, ServerResponse } from 'node:http';
import superjson from 'superjson';
import { findTopic, listTopics, topicPath } from '../topics';
import { answerPath, findAnswer, listAnswers } from '../answers';
import { absoluteUrl, localeVerseHubPath } from '../bible/urls';
import { usfmFromLocaleBookSlug } from '../bible/books';
import { hebrewChapter } from '../bible/psalms';
import { isNumericChapter, isNumericVerse, verseUsfm } from '../bible/usfm';
import { chapterBriefIndex, chapterStudyPath } from '../commentary';
import {
	answerMarkdown,
	chapterBriefMarkdown,
	homeMarkdown,
	markdownNotFoundPage,
	markdownResponse,
	topicMarkdown,
	verseBriefMarkdown,
} from '../markdown';
import { findVerseBrief } from '../verse-briefs';
import { hasLocalizedHubs } from '../i18n/navigation';
import { matchPage, type PageMatch } from './routes';
import { loaders } from './loaders';
import { buildPageContext } from './context';
import { isRouteControl } from './navigation';
import type { PageEnvelope } from './envelope';
import type { PageContext } from './types';
import { dispatchResource, isResourcePath } from '../../resources/dispatch';

/** Secrets stay on this server graph, eliminated from the hydrated page bundle. */
export function webRequest(req: IncomingMessage, pathname = req.url || '/'): Request {
	const headers = new Headers();
	for (const [name, value] of Object.entries(req.headers)) {
		if (Array.isArray(value)) value.forEach((item) => headers.append(name, item));
		else if (value !== undefined) headers.set(name, value);
	}
	const host = headers.get('host') || 'localhost';
	const url = new URL(pathname, `http://${host}`);
	return new Request(url, { method: req.method || 'GET', headers });
}

export async function sendResponse(res: ServerResponse, response: Response): Promise<void> {
	res.statusCode = response.status;
	response.headers.forEach((value, name) => res.setHeader(name, value));
	res.end(Buffer.from(await response.arrayBuffer()));
}

/** True when the client explicitly prefers `text/markdown` over `text/html`. */
export function wantsMarkdown(request: Request): boolean {
	const accept = request.headers.get('accept');
	if (!accept || !accept.toLowerCase().includes('text/markdown')) return false;
	let mdQ = 0;
	let htmlQ = 0;
	for (const part of accept.split(',')) {
		const [rawType, ...params] = part.trim().split(';');
		const type = rawType?.trim().toLowerCase();
		const qParam = params
			.map((p) => p.trim().toLowerCase())
			.find((p) => p.startsWith('q='));
		const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
		const weight = Number.isNaN(q) ? 0 : q;
		if (type === 'text/markdown') mdQ = Math.max(mdQ, weight);
		else if (type === 'text/html') htmlQ = Math.max(htmlQ, weight);
	}
	return mdQ > 0 && mdQ >= htmlQ;
}

const EMPTY_PROPS: GetServerSidePropsResult<PageEnvelope> = {
	props: {
		kind: 'NotFound',
		data: '{}',
		footer: { topics: [], answers: [] },
		lang: 'en',
		dir: 'ltr',
	},
};

export async function negotiateMarkdown(
	match: PageMatch,
	context: PageContext,
): Promise<Response | null> {
	const { request, site, locals } = context;
	const { locale } = locals;
	const pathname = new URL(request.url).pathname;

	if (match.kind === 'Home') {
		return markdownResponse(await homeMarkdown(site), {
			canonical: absoluteUrl(site, '/'),
			lang: 'en',
			request,
			noindex: false,
			varyAccept: true,
		});
	}
	if (match.kind === 'NotFound') {
		return markdownNotFoundPage(pathname, site);
	}
	if (match.kind === 'TopicDetail' && match.params.slug) {
		const topic = await findTopic(match.params.slug, locale);
		if (!topic) return markdownNotFoundPage(pathname, site);
		return markdownResponse(await topicMarkdown(topic, site, locale), {
			canonical: absoluteUrl(site, topicPath(topic.id, locale)),
			lang: locale.htmlLang,
			request,
			noindex: false,
			varyAccept: true,
		});
	}
	if (match.kind === 'AnswerDetail' && match.params.slug) {
		const answer = await findAnswer(match.params.slug, locale);
		if (!answer) return markdownNotFoundPage(pathname, site);
		return markdownResponse(await answerMarkdown(answer, site, locale), {
			canonical: absoluteUrl(site, answerPath(answer.id, locale)),
			lang: locale.htmlLang,
			request,
			noindex: false,
			varyAccept: true,
		});
	}
	if (match.kind === 'StudyChapter' && match.params.book && match.params.chapter) {
		if (!isNumericChapter(match.params.chapter)) return markdownNotFoundPage(pathname, site);
		const bookUsfm = usfmFromLocaleBookSlug(locals.locale, match.params.book);
		const hebrew = bookUsfm ? hebrewChapter(locals.locale, bookUsfm, match.params.chapter) : null;
		if (!bookUsfm || hebrew === null) return markdownNotFoundPage(pathname, site);
		const brief = (await chapterBriefIndex(locals.locale)).get(`${bookUsfm}.${hebrew}`);
		if (brief) {
			return markdownResponse(await chapterBriefMarkdown(brief, site, locals.locale), {
				canonical: absoluteUrl(site, chapterStudyPath(bookUsfm, String(hebrew), locals.locale)),
				lang: locals.locale.htmlLang,
				request,
				noindex: false,
				varyAccept: true,
			});
		}
	}
	if (match.kind === 'VerseHub' && match.params.book && match.params.chapter && match.params.verse) {
		if (!isNumericChapter(match.params.chapter) || !isNumericVerse(match.params.verse)) {
			return markdownNotFoundPage(pathname, site);
		}
		const bookUsfm = usfmFromLocaleBookSlug(locale, match.params.book);
		const hebrew = bookUsfm ? hebrewChapter(locale, bookUsfm, match.params.chapter) : null;
		if (!bookUsfm || hebrew === null) return markdownNotFoundPage(pathname, site);
		const usfm = verseUsfm(bookUsfm, String(hebrew), match.params.verse);
		const entry = await findVerseBrief(usfm, locale);
		if (entry) {
			const canonicalPath = localeVerseHubPath(usfm, locale) ?? pathname;
			return markdownResponse(await verseBriefMarkdown(entry, site, locale), {
				canonical: absoluteUrl(site, canonicalPath),
				lang: locale.htmlLang,
				request,
				noindex: false,
				varyAccept: true,
			});
		}
	}
	return null;
}

export async function getPageProps(
	ctx: GetServerSidePropsContext,
): Promise<GetServerSidePropsResult<PageEnvelope>> {
	const request = webRequest(ctx.req, ctx.resolvedUrl);
	const context = buildPageContext(request);
	if (isResourcePath(new URL(request.url).pathname)) {
		await sendResponse(ctx.res, await dispatchResource(request));
		return EMPTY_PROPS;
	}
	try {
		const pathname = new URL(request.url).pathname;
		const match = matchPage(pathname);
		context.params = match.params;
		const preferMarkdown = wantsMarkdown(request);

		if (preferMarkdown) {
			const negotiated = await negotiateMarkdown(match, context);
			if (negotiated) {
				await sendResponse(ctx.res, negotiated);
				return EMPTY_PROPS;
			}
		}

		let kind = match.kind;
		let model: unknown;
		try {
			model = await loaders[kind](context);
		} catch (error) {
			if (!isRouteControl(error) || error.status !== 404) throw error;
			if (preferMarkdown) {
				await sendResponse(ctx.res, markdownNotFoundPage(pathname, context.site));
				return EMPTY_PROPS;
			}
			kind = 'NotFound';
			model = await loaders.NotFound(context);
		}
		// Last-Modified based on an editorial review date cannot validate the full
		// rendered page: its template, navigation, and licensed passage can change
		// independently. Keep date metadata in the HTML, but let Next compare the
		// rendered response body against its ETag for conditional requests.
		context.response.headers.delete('Last-Modified');
		const [topics, answers] = hasLocalizedHubs(context.locals.locale.code)
			? [[], []]
			: await Promise.all([listTopics(), listAnswers()]);
		ctx.res.statusCode = context.response.status;
		context.response.headers.forEach((value, name) => ctx.res.setHeader(name, value));
		const localized = (model as { locale?: { htmlLang: string; dir: 'ltr' | 'rtl' } })?.locale;
		ctx.res.setHeader('Content-Language', localized?.htmlLang || 'en');
		ctx.res.setHeader('Vary', 'Accept');
		return {
			props: {
				kind,
				data: superjson.stringify(model),
				lang: localized?.htmlLang || 'en',
				dir: localized?.dir || 'ltr',
				footer: {
					topics: topics.slice(0, 5).map(({ id, data }) => ({ id, data: { title: data.title } })),
					answers: answers.slice(0, 5).map(({ id, data }) => ({ id, data: { label: data.label } })),
					verification: {
						...(process.env.GOOGLE_SITE_VERIFICATION
							? { google: process.env.GOOGLE_SITE_VERIFICATION }
							: {}),
						...(process.env.BING_SITE_VERIFICATION
							? { bing: process.env.BING_SITE_VERIFICATION }
							: {}),
					},
				},
			},
		};
	} catch (error) {
		if (isRouteControl(error) && error.location) {
			return {
				redirect: {
					destination: error.location,
					statusCode: error.status as 301 | 302 | 303 | 307 | 308,
				},
			};
		}
		throw error;
	}
}

export async function apiResource(req: NextApiRequest, res: NextApiResponse): Promise<void> {
	await sendResponse(res, await dispatchResource(webRequest(req)));
}
