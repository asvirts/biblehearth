import { getCollection, type CollectionEntry, type CollectionName } from './index';
import { DEFAULT_LOCALE, localeForCode, type Locale } from '../i18n/locales';

/**
 * The language of a content file is the folder it sits in: `es/anxiety` is
 * Spanish, `anxiety` is English. A folder that is not a registered locale reads
 * as English, where a misfiled entry is visible instead of silently missing.
 */
export function entryLocale(id: string): Locale {
	const cut = id.indexOf('/');
	return cut < 0 ? DEFAULT_LOCALE : (localeForCode(id.slice(0, cut)) ?? DEFAULT_LOCALE);
}

/** The shared English filename, which is what cross-references name. */
export function entrySlug(id: string): string {
	return id.slice(id.lastIndexOf('/') + 1);
}

/** Published entries in one language, identified by slug. */
export async function localizedEntries<T extends CollectionName>(
	collection: T,
	locale: Locale = DEFAULT_LOCALE,
): Promise<CollectionEntry<T>[]> {
	const entries = await getCollection(
		collection,
		({ id, data }) => !data.draft && entryLocale(id).code === locale.code,
	);
	return entries.map((entry) => ({ ...entry, id: entrySlug(entry.id) }));
}

/**
 * hreflang links between the published versions of one entry. Empty unless there
 * are at least two, because a cluster of one says nothing.
 */
export async function entryAlternates(
	collection: CollectionName,
	slug: string,
	pathFor: (locale: Locale) => string,
): Promise<{ hreflang: string; href: string }[]> {
	const entries = await getCollection(
		collection,
		({ id, data }) => !data.draft && entrySlug(id) === slug,
	);
	const locales = new Map(
		entries.map(({ id }) => entryLocale(id)).map((locale) => [locale.code, locale]),
	);
	return locales.size > 1
		? [...locales.values()].map((locale) => ({ hreflang: locale.htmlLang, href: pathFor(locale) }))
		: [];
}
