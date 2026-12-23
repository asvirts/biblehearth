import type { ResourceHandler } from '../lib/page/types';
import { answerPath, listAnswers } from '../lib/answers';
import { articleSitemapEntries } from '../lib/article-sitemap';
import { latestDate, urlsetXmlWithLastmod, xmlResponse } from '../lib/sitemap';

export const GET: ResourceHandler = async ({ request, site }) => {
	const answers = await listAnswers();
	const entries = await articleSitemapEntries(listAnswers, ({ id }, locale) =>
		answerPath(id, locale),
	);

	return xmlResponse(
		urlsetXmlWithLastmod(site, [
			// The hub is a list of the answers, so it changed when the newest of
			// them did. The other languages' hubs are in sitemap-pages.xml.
			{ path: '/answers', lastmod: latestDate(answers.map((answer) => answer.data.reviewedAt)) },
			...entries,
		]),
		request,
	);
};
