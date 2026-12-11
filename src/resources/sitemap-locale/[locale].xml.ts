import type { ResourceHandler } from '../../lib/page/types';
import { versionPath } from '../../lib/bible/urls';
import { NOTFOUND_CACHE_CONTROL, RETRY_AFTER_SECONDS } from '../../lib/http';
import { localeForCode } from '../../lib/i18n/locales';
import { bibleSitemapPaths, urlsetXml, xmlResponse } from '../../lib/sitemap';
import {
	getBibleIndex,
	getDefaultVersion,
	listVersions,
	versionSlug,
} from '../../lib/youversion/api';

/**
 * The default licensed Bible edition for one locale.
 *
 * English version landing pages (`/bible/niv`, etc.) live in `sitemap-pages.xml`,
 * so `/sitemap-locale/en.xml` submits only the books and chapters of NIV and
 * never duplicates `/bible/niv` across two sitemaps.
 */
export const GET: ResourceHandler = async ({ params, request, site }) => {
	const code = params.locale;
	const locale = code ? localeForCode(code) : null;
	if (!locale) {
		return new Response('Not found', {
			status: 404,
			headers: {
				'Cache-Control': NOTFOUND_CACHE_CONTROL,
				'X-Robots-Tag': 'noindex',
			},
		});
	}

	try {
		const [version, catalog] = await Promise.all([getDefaultVersion(locale), listVersions(locale)]);
		if (!version) {
			throw new Error(`No default Bible version for locale ${locale.code}`);
		}

		const slug = versionSlug(version, catalog);
		const index = await getBibleIndex(version.id);
		const paths = locale.prefix
			? [versionPath(slug, locale), ...bibleSitemapPaths(slug, index, locale)]
			: bibleSitemapPaths(slug, index, locale);
		return xmlResponse(urlsetXml(site, paths), request);
	} catch {
		return new Response('Sitemap unavailable', {
			status: 503,
			headers: {
				'Cache-Control': 'no-store',
				'Retry-After': String(RETRY_AFTER_SECONDS),
			},
		});
	}
};
