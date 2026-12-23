import { ARTICLE_LOCALES } from './i18n/article-locales';
import type { Locale } from './i18n/locales';
import { sitemapAlternates, type SitemapEntry } from './sitemap';

type Article = { id: string; data: { reviewedAt: Date } };

/** One article collection in every language it is written in, cross-linked by slug. */
export async function articleSitemapEntries<T extends Article>(
	list: (locale: Locale) => Promise<T[]>,
	pathFor: (article: T, locale: Locale) => string,
): Promise<SitemapEntry[]> {
	const perLocale = await Promise.all(
		ARTICLE_LOCALES.map(async (locale) => ({ locale, articles: await list(locale) })),
	);
	const locales = new Map<string, Map<Locale, string>>();
	for (const { locale, articles } of perLocale) {
		for (const article of articles) {
			const paths = locales.get(article.id) ?? new Map<Locale, string>();
			locales.set(article.id, paths.set(locale, pathFor(article, locale)));
		}
	}
	return perLocale.flatMap(({ locale, articles }) =>
		articles.map((article) => {
			const paths = locales.get(article.id)!;
			return {
				path: paths.get(locale)!,
				lastmod: article.data.reviewedAt,
				alternates: sitemapAlternates([...paths.keys()], (other) => paths.get(other)!),
			};
		}),
	);
}
