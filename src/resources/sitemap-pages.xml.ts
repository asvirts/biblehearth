import type { ResourceHandler } from '../lib/page/types';
import { briefedChapters, STUDY_HUB_PATH } from '../lib/commentary';
import { DEGRADED_CACHE_CONTROL, SITEMAP_CACHE_CONTROL } from '../lib/http';
import { DEFAULT_LOCALE, localeForCode } from '../lib/i18n/locales';
import { HUB_PATHS, hubPath, LOCALIZED_STUDY_LANGUAGES } from '../lib/i18n/navigation';
import { latestDate, pageSitemapPaths, urlsetXmlWithLastmod, xmlResponse } from '../lib/sitemap';
import { listVerseBriefs } from '../lib/verse-briefs';
import { listVersions, versionSlug } from '../lib/youversion/api';

async function studyLastmod(): Promise<Date | undefined> {
	const [briefed, verses] = await Promise.all([briefedChapters(DEFAULT_LOCALE), listVerseBriefs()]);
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
	const hubs = await Promise.all(
		LOCALIZED_STUDY_LANGUAGES.map(async (lang) => {
			const chapters = await briefedChapters(localeForCode(lang)!);
			const date = latestDate(chapters.map((chapter) => chapter.reviewedAt));
			return HUB_PATHS.map((path) => ({
				path: hubPath(lang, path),
				lastmod: path === '/versions' ? undefined : date,
			}));
		}),
	);

	return xmlResponse(
		urlsetXmlWithLastmod(site, [
			...pageSitemapPaths(slugs).map((path) => ({
				path,
				lastmod: path === STUDY_HUB_PATH ? reviewed : undefined,
			})),
			...hubs.flat(),
		]),
		request,
		degraded ? DEGRADED_CACHE_CONTROL : SITEMAP_CACHE_CONTROL,
	);
};
