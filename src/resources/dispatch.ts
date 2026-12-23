import type { ResourceHandler } from '../lib/page/types';
import { splitLocalePath } from '../lib/i18n/locales';
import { hasLocalizedArticles } from '../lib/i18n/navigation';
import { buildPageContext } from '../lib/page/context';
import { GET as sitemapIndex } from './sitemap.xml';
import { GET as sitemapAnswers } from './sitemap-answers.xml';
import { GET as sitemapCommentary } from './sitemap-commentary.xml';
import { GET as sitemapPages } from './sitemap-pages.xml';
import { GET as sitemapTopics } from './sitemap-topics.xml';
import { GET as sitemapVerses } from './sitemap-verses.xml';
import { GET as sitemapLocale } from './sitemap-locale/[locale].xml';
import { GET as llms } from './llms.txt';
import { GET as chapterMarkdown } from './[book]/[chapter].md';
import { GET as topicMarkdown } from './topics/[slug].md';
import { GET as answerMarkdown } from './answers/[slug].md';
import { GET as verseMarkdown } from './verse/[book]/[chapter]/[verse].md';
import { GET as read } from './read';
import { GET as warm } from './api/warm';
import { GET as i18nSmoke } from './api/i18n-smoke';

const rootFixed: Readonly<Record<string, ResourceHandler>> = {
	'/sitemap.xml': sitemapIndex,
	'/sitemap-answers.xml': sitemapAnswers,
	'/sitemap-commentary.xml': sitemapCommentary,
	'/sitemap-pages.xml': sitemapPages,
	'/sitemap-topics.xml': sitemapTopics,
	'/sitemap-verses.xml': sitemapVerses,
	'/llms.txt': llms,
	'/api/warm': warm,
};

const localizedFixed: Readonly<Record<string, ResourceHandler>> = {
	'/read': read,
	'/api/i18n-smoke': i18nSmoke,
};

type Match = { handler: ResourceHandler; params: Record<string, string> };

/** Resolve resource endpoints while rejecting locale prefixes on English-only resources. */
function matchResource(pathname: string): Match | null {
	const { locale, rest } = splitLocalePath(pathname);
	if (Object.hasOwn(localizedFixed, rest)) return { handler: localizedFixed[rest]!, params: {} };
	if (!locale.prefix && Object.hasOwn(rootFixed, rest)) {
		return { handler: rootFixed[rest]!, params: {} };
	}

	const localeMap = locale.prefix ? null : rest.match(/^\/sitemap-locale\/([^/]+)\.xml$/);
	if (localeMap) {
		return { handler: sitemapLocale, params: { locale: localeMap[1]! } };
	}

	if (!locale.prefix || hasLocalizedArticles(locale.code)) {
		const verseMatch = rest.match(/^\/verse\/([^/]+)\/([^/]+)\/([^/]+)\.md$/);
		if (verseMatch) {
			try {
				return {
					handler: verseMarkdown,
					params: {
						book: decodeURIComponent(verseMatch[1]!),
						chapter: decodeURIComponent(verseMatch[2]!),
						verse: decodeURIComponent(verseMatch[3]!),
					},
				};
			} catch {
				return { handler: verseMarkdown, params: { book: '', chapter: '', verse: '' } };
			}
		}

		const patterns: ReadonlyArray<[RegExp, ResourceHandler, string]> = [
			[/^\/topics\/([^/]+)\.md$/, topicMarkdown, 'slug'],
			[/^\/answers\/([^/]+)\.md$/, answerMarkdown, 'slug'],
		];
		for (const [pattern, handler, key] of patterns) {
			const match = rest.match(pattern);
			if (match) {
				try {
					return { handler, params: { [key]: decodeURIComponent(match[1]!) } };
				} catch {
					return { handler, params: { [key]: '' } };
				}
			}
		}
	}

	if (/^\/[^/]+\/[^/]+\.md$/.test(rest)) {
		return { handler: chapterMarkdown, params: {} };
	}
	return null;
}

export function isResourcePath(pathname: string): boolean {
	return matchResource(pathname) !== null;
}

/** Route a public URL to the framework-neutral handler that owns it. */
export async function dispatchResource(request: Request): Promise<Response> {
	if (request.method !== 'GET' && request.method !== 'HEAD') {
		return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
	}
	const url = new URL(request.url);
	const match = matchResource(url.pathname);
	if (!match) {
		return new Response('Not found', {
			status: 404,
			headers: {
				'Cache-Control': 'no-store',
				'X-Robots-Tag': 'noindex',
			},
		});
	}
	if (request.method === 'HEAD' && match.handler === warm) {
		return new Response(null, { status: 405, headers: { Allow: 'GET' } });
	}
	const context = buildPageContext(request, match.params);
	const response = await match.handler(context);
	return request.method === 'HEAD'
		? new Response(null, {
				status: response.status,
				statusText: response.statusText,
				headers: response.headers,
			})
		: response;
}
