import type { ResourceHandler } from '../lib/page/types';
import { briefedChapters, STUDY_HUB_PATH } from '../lib/commentary';
import { DEGRADED_CACHE_CONTROL, SITEMAP_CACHE_CONTROL } from '../lib/http';
import { DEFAULT_LOCALE } from '../lib/i18n/locales';
import { latestDate, pageSitemapPaths, urlsetXmlWithLastmod, xmlResponse } from '../lib/sitemap';
import { listVerseBriefs } from '../lib/verse-briefs';
import { listVersions, versionSlug } from '../lib/youversion/api';

async function studyLastmod(): Promise<Date | undefined> {
	const [briefed, verses] = await Promise.all([
		briefedChapters(DEFAULT_LOCALE),
		listVerseBriefs(),
	]);
	return latestDate([
		...briefed.map((chapter) => chapter.reviewedAt),
		...verses.map(({ data }) => data.reviewedAt),
	]);
}

export const GET: ResourceHandler = async ({ request, site }) => {
	let slugs: string[] = [];
	let degraded = false;
	try {
		const versions = await listVersions();
		slugs = versions.map((version) => versionSlug(version, versions));
		if (slugs.length === 0) degraded = true;
	} catch {
		degraded = true;
	}

	const reviewed = await studyLastmod().catch(() => undefined);

	return xmlResponse(
		urlsetXmlWithLastmod(
			site,
			pageSitemapPaths(slugs).map((path) => ({
				path,
				lastmod: path === STUDY_HUB_PATH ? reviewed : undefined,
			})),
		),
		request,
		degraded ? DEGRADED_CACHE_CONTROL : SITEMAP_CACHE_CONTROL,
	);
};
