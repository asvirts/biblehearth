import type { ResourceHandler } from '../lib/page/types';
import { articleSitemapEntries } from '../lib/article-sitemap';
import { localeVerseHubPath } from '../lib/bible/urls';
import { urlsetXmlWithLastmod, xmlResponse } from '../lib/sitemap';
import { listVerseBriefs } from '../lib/verse-briefs';

/**
 * Only verse hubs carrying original BibleHearth explanations are indexable and
 * submitted here. Unbriefed verse hubs render `noindex, follow` so ~31,000
 * syndicated comparison pages do not dilute crawl budget or index quality.
 */
export const GET: ResourceHandler = async ({ request, site }) => {
	const entries = await articleSitemapEntries(
		listVerseBriefs,
		({ data }, locale) => localeVerseHubPath(data.usfm, locale)!,
	);
	return xmlResponse(urlsetXmlWithLastmod(site, entries), request);
};
