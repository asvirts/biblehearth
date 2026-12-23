import type { ResourceHandler } from '../lib/page/types';
import { listAnswers } from '../lib/answers';
import { briefedChapters } from '../lib/commentary';
import { LOCALES, type Locale } from '../lib/i18n/locales';
import { ARTICLE_LOCALES } from '../lib/i18n/article-locales';
import {
	latestDate,
	localeSitemapPath,
	sitemapIndexXml,
	xmlResponse,
	type SitemapEntry,
} from '../lib/sitemap';
import { listTopics } from '../lib/topics';
import { listVerseBriefs } from '../lib/verse-briefs';

async function sitemapLastmods(): Promise<Record<string, Date | undefined>> {
	const everywhere = async <T>(list: (locale: Locale) => Promise<T[]>) =>
		(await Promise.all(ARTICLE_LOCALES.map(list))).flat();
	const [topics, answers, briefsPerLocale, verses] = await Promise.all([
		everywhere(listTopics),
		everywhere(listAnswers),
		Promise.all(LOCALES.map(async (locale) => ({ locale, briefs: await briefedChapters(locale) }))),
		everywhere(listVerseBriefs),
	]);

	const briefs = latestDate(
		briefsPerLocale.flatMap(({ briefs: list }) => list.map((chapter) => chapter.reviewedAt)),
	);
	const verseDates = verses.map(({ data }) => data.reviewedAt);

	return {
		'/sitemap-pages.xml': latestDate([briefs, ...verseDates]),
		'/sitemap-topics.xml': latestDate(topics.map((topic) => topic.data.reviewedAt)),
		'/sitemap-answers.xml': latestDate(answers.map((answer) => answer.data.reviewedAt)),
		'/sitemap-commentary.xml': briefs,
		'/sitemap-verses.xml': latestDate(verseDates),
	};
}

export const GET: ResourceHandler = async ({ request, site }) => {
	const lastmods = await sitemapLastmods().catch((): Record<string, undefined> => ({}));

	/**
	 * A locale sitemap lists a whole Bible: about 1,200 reader pages of licensed
	 * text in its default translation. Only the languages with articles as well
	 * as chapter studies submit theirs. The others submit their studies, through
	 * sitemap-commentary.xml, and nothing else: submitting seven more Bibles would
	 * bury the original writing and spend metered passage quota on the crawl.
	 */
	const localeSitemaps = ARTICLE_LOCALES.map(localeSitemapPath);

	const children: SitemapEntry[] = [
		{ path: '/sitemap-pages.xml' },
		{ path: '/sitemap-topics.xml' },
		{ path: '/sitemap-answers.xml' },
		{ path: '/sitemap-commentary.xml' },
		{ path: '/sitemap-verses.xml' },
		...localeSitemaps.map((path) => ({ path })),
	];

	return xmlResponse(
		sitemapIndexXml(
			site,
			children.map((child) => ({
				...child,
				lastmod: lastmods[child.path],
			})),
		),
		request,
	);
};
