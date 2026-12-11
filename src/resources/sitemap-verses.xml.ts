import type { ResourceHandler } from '../lib/page/types';
import { urlsetXmlWithLastmod, xmlResponse } from '../lib/sitemap';
import { verseHubPath } from '../lib/bible/urls';
import { listVerseBriefs } from '../lib/verse-briefs';

/**
 * Only verse hubs carrying original BibleHearth explanations are indexable and
 * submitted here. Unbriefed verse hubs render `noindex, follow` so ~31,000
 * syndicated comparison pages do not dilute crawl budget or index quality.
 */
export const GET: ResourceHandler = async ({ request, site }) => {
	const briefs = await listVerseBriefs();
	const authored = briefs.flatMap(({ data }) => {
		const path = verseHubPath(data.usfm);
		return path ? [{ path, lastmod: data.reviewedAt }] : [];
	});
	return xmlResponse(urlsetXmlWithLastmod(site, authored), request);
};
