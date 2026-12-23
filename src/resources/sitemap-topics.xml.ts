import type { ResourceHandler } from '../lib/page/types';
import { articleSitemapEntries } from '../lib/article-sitemap';
import { latestDate, urlsetXmlWithLastmod, xmlResponse } from '../lib/sitemap';
import { listTopics, topicPath } from '../lib/topics';

export const GET: ResourceHandler = async ({ request, site }) => {
	const topics = await listTopics();
	const entries = await articleSitemapEntries(listTopics, ({ id }, locale) =>
		topicPath(id, locale),
	);

	return xmlResponse(
		urlsetXmlWithLastmod(site, [
			// The hub is a list of the topics, so it changed when the newest of
			// them did. Real, and the same reasoning the index applies one level up.
			// The other languages' hubs are in sitemap-pages.xml.
			{ path: '/topics', lastmod: latestDate(topics.map((topic) => topic.data.reviewedAt)) },
			...entries,
		]),
		request,
	);
};
