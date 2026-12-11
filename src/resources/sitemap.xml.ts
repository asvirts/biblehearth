import type { ResourceHandler } from '../lib/page/types';
import { listAnswers } from '../lib/answers';
import { briefedChapters } from '../lib/commentary';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '../lib/i18n/locales';
import {
	latestDate,
	localeSitemapPath,
	sitemapIndexXml,
	xmlResponse,
	type SitemapEntry,
} from '../lib/sitemap';
import { listTopics } from '../lib/topics';
import { listVerseBriefs } from '../lib/verse-briefs';

async function sitemapInventory(): Promise<{
	lastmods: Record<string, Date | undefined>;
	briefedLocales: Locale[];
}> {
	const [topics, answers, englishBriefs, briefsPerLocale, verses] = await Promise.all([
		listTopics(),
		listAnswers(),
		briefedChapters(DEFAULT_LOCALE),
		Promise.all(LOCALES.map(async (locale) => ({ locale, briefs: await briefedChapters(locale) }))),
		listVerseBriefs(),
	]);

	const briefs = latestDate(
		briefsPerLocale.flatMap(({ briefs: list }) => list.map((chapter) => chapter.reviewedAt)),
	);
	const verseDates = verses.map(({ data }) => data.reviewedAt);

	return {
		briefedLocales: briefsPerLocale
			.filter(({ briefs: list }) => list.length > 0)
			.map(({ locale }) => locale),
		lastmods: {
			'/sitemap-pages.xml': latestDate([
				...englishBriefs.map((chapter) => chapter.reviewedAt),
				...verseDates,
			]),
			'/sitemap-topics.xml': latestDate(topics.map((topic) => topic.data.reviewedAt)),
			'/sitemap-answers.xml': latestDate(answers.map((answer) => answer.data.reviewedAt)),
			'/sitemap-commentary.xml': briefs,
			'/sitemap-verses.xml': latestDate(verseDates),
		},
	};
}

export const GET: ResourceHandler = async ({ request, site }) => {
	let lastmods: Record<string, Date | undefined> = {};
	let briefedLocales: Locale[] = [DEFAULT_LOCALE];
	try {
		({ lastmods, briefedLocales } = await sitemapInventory());
	} catch {
		lastmods = {};
	}

	/**
	 * Only locales that carry original BibleHearth writing enter the sitemap
	 * index. Submitting ~60,000 pure syndicated Scripture pages for 55 unbriefed
	 * languages dilutes original-content signals and spends metered passage
	 * quota. As soon as a new language ships its first chapter brief, its locale
	 * sitemap appears here automatically.
	 */
	const localeSitemaps = briefedLocales.map(localeSitemapPath);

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
