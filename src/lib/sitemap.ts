import { createHash } from 'node:crypto';
import { hasBook } from './bible/books';
import { isNumericChapter } from './bible/usfm';
import {
	absoluteUrl,
	bookPath,
	chapterPath,
	normalizePath,
	versionPath,
} from './bible/urls';
import { SITEMAP_CACHE_CONTROL } from './http';
import { DEFAULT_LOCALE, type Locale } from './i18n/locales';
import { ABOUT_PATH, CONTACT_PATH, PRIVACY_PATH } from './site';

/** Sitemap protocol hard limit (uncompressed URL count). */
export const SITEMAP_URL_LIMIT = 50_000;

export function versionSitemapPath(versionSlug: string): string {
	return `/sitemap-bible/${versionSlug}.xml`;
}

export function localeSitemapPath(
	locale: Pick<Locale, 'code'> | string,
): string {
	const code = typeof locale === 'string' ? locale : locale.code;
	return `/sitemap-locale/${code}.xml`;
}

export function pageSitemapPaths(versionSlugs: readonly string[]): string[] {
	const unique = [...new Set(versionSlugs)];
	return [
		'/',
		'/verse-of-the-day',
		'/versions',
		'/study',
		ABOUT_PATH,
		CONTACT_PATH,
		PRIVACY_PATH,
		'/attributions',
		// Not `.map(versionPath)`: `map` passes the index as a second argument, and
		// `versionPath`'s second parameter is the locale.
		...unique.map((slug) => versionPath(slug)),
	];
}

export function bibleSitemapPaths(
	versionSlug: string,
	index: {
		books: ReadonlyArray<{
			id: string;
			chapters: ReadonlyArray<{ id: string }>;
		}>;
	},
	locale: Locale = DEFAULT_LOCALE,
): string[] {
	const books: string[] = [];
	const chapters: string[] = [];

	for (const book of index.books) {
		if (!hasBook(locale, book.id)) {
			continue;
		}

		books.push(bookPath(versionSlug, book.id, locale));

		for (const chapter of book.chapters) {
			if (!isNumericChapter(chapter.id)) {
				continue;
			}

			chapters.push(chapterPath(versionSlug, book.id, chapter.id, locale));
		}
	}

	return [...new Set([...books, ...chapters])].slice(0, SITEMAP_URL_LIMIT);
}

export type SitemapAlternate = {
	hreflang: string;
	href: string;
};

/**
 * One entry in a sitemap or a sitemap index.
 *
 * `lastmod` is optional and stays optional on purpose. `alternates` emits
 * `<xhtml:link rel="alternate" hreflang="..." href="..." />` annotations when
 * a URL has localized equivalents.
 */
export type SitemapEntry = {
	path: string;
	lastmod?: Date;
	alternates?: readonly SitemapAlternate[];
};

/** Reciprocal language annotations, or none for a page in one language. */
export function sitemapAlternates(
	locales: readonly Locale[],
	pathFor: (locale: Locale) => string,
): SitemapAlternate[] | undefined {
	if (locales.length <= 1) return undefined;
	const entries: SitemapAlternate[] = locales.map((locale) => ({
		hreflang: locale.htmlLang,
		href: pathFor(locale),
	}));
	const english = locales.find((locale) => !locale.prefix);
	if (english) {
		entries.push({ hreflang: 'x-default', href: pathFor(english) });
	}
	return entries;
}

export function urlsetXml(
	site: URL | undefined,
	paths: readonly string[],
): string {
	return urlsetXmlWithLastmod(
		site,
		paths.map((path) => ({ path })),
	);
}

export function urlsetXmlWithLastmod(
	site: URL | undefined,
	entries: readonly SitemapEntry[],
): string {
	const unique = uniqueEntries(entries);
	const hasAlternates = unique.some((entry) => (entry.alternates?.length ?? 0) > 0);
	const xmlns = hasAlternates
		? 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"'
		: 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';

	const urls = unique
		.map((entry) => {
			const alts = entry.alternates?.length
				? entry.alternates
						.map(
							(alt) =>
								`\n    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(absoluteUrl(site, alt.href))}" />`,
						)
						.join('')
				: '';
			return `  <url>\n    <loc>${escapeXml(absoluteUrl(site, entry.path))}</loc>${lastmodTag(entry.lastmod)}${alts}\n  </url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset ${xmlns}>\n${urls}\n</urlset>\n`;
}

export function sitemapIndexXml(
	site: URL | undefined,
	entries: readonly SitemapEntry[],
): string {
	const items = uniqueEntries(entries)
		.map(
			(entry) =>
				`  <sitemap>\n    <loc>${escapeXml(absoluteUrl(site, entry.path))}</loc>${lastmodTag(entry.lastmod)}\n  </sitemap>`,
		)
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
}

export function latestDate(
	dates: readonly (Date | undefined)[],
): Date | undefined {
	let latest: Date | undefined;
	for (const date of dates) {
		if (date && (!latest || date > latest)) {
			latest = date;
		}
	}
	return latest;
}

export function weakEtag(body: string): string {
	return `W/"${createHash('sha256').update(body).digest('base64url').slice(0, 22)}"`;
}

export function etagMatches(request: Request | undefined, etag: string): boolean {
	const header = request?.headers.get('if-none-match');
	if (!header) return false;
	const normalize = (tag: string) => tag.trim().replace(/^W\//, '');
	const target = normalize(etag);
	return header
		.split(',')
		.some((candidate) => candidate.trim() === '*' || normalize(candidate) === target);
}

export async function xmlResponse(
	body: string,
	request?: Request,
	cacheControl: string = SITEMAP_CACHE_CONTROL,
): Promise<Response> {
	const etag = weakEtag(body);
	const headers = new Headers({
		'Content-Type': 'application/xml; charset=utf-8',
		'Cache-Control': cacheControl,
		ETag: etag,
		Vary: 'Accept-Encoding',
	});

	if (etagMatches(request, etag)) {
		return new Response(null, { status: 304, headers });
	}

	if (!acceptsGzip(request)) {
		return new Response(body, { headers });
	}

	headers.set('Content-Encoding', 'gzip');
	return new Response(await gzipUtf8(body), { headers });
}

function acceptsGzip(request?: Request): boolean {
	const header = request?.headers.get('accept-encoding');
	if (!header) {
		return false;
	}

	const weights = new Map<string, number>();
	for (const part of header.split(',')) {
		const [token, ...params] = part.trim().split(';');
		const name = token?.trim().toLowerCase();
		if (!name) {
			continue;
		}
		const q = params
			.map((param) => param.trim().toLowerCase())
			.find((param) => param.startsWith('q='));
		const weight = q ? Number.parseFloat(q.slice(2)) : 1;
		weights.set(name, Number.isNaN(weight) ? 0 : weight);
	}

	const gzip = weights.get('gzip');
	if (gzip !== undefined) {
		return gzip > 0;
	}
	return (weights.get('*') ?? 0) > 0;
}

/** Date-only, which is all a review date knows and all a crawler needs. */
function lastmodTag(lastmod?: Date): string {
	return lastmod
		? `\n    <lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`
		: '';
}

function uniqueEntries(entries: readonly SitemapEntry[]): SitemapEntry[] {
	const seen = new Set<string>();
	const unique: SitemapEntry[] = [];
	for (const entry of entries) {
		const path = normalizePath(entry.path);
		if (seen.has(path)) {
			continue;
		}
		seen.add(path);
		unique.push({ ...entry, path });
	}
	return unique;
}

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

async function gzipUtf8(body: string): Promise<ArrayBuffer> {
	const stream = new Blob([body]).stream().pipeThrough(new CompressionStream('gzip'));
	return new Response(stream).arrayBuffer();
}
