import { marked } from 'marked';
import { localizedEntries } from './content/locales';
import type { Locale } from './i18n/locales';
import { verseHubPath } from './bible/urls';
import { chapterInRange } from './bible/chapters';

/** Authored commentary only; this module never fetches licensed Scripture. */
export async function listVerseBriefs(locale?: Locale) {
	const briefs = await localizedEntries('verses', locale);
	const seen = new Set<string>();
	for (const { id, data } of briefs) {
		const [book = '', chapter = ''] = data.usfm.split('.');
		const path = verseHubPath(data.usfm);
		// The deploy notifier derives paths from filenames, which stay English in
		// every language; enforce the same identity.
		if (
			!chapterInRange(book, chapter) ||
			path !== `/verse/${id.replace(/-(\d+)-(\d+)$/, '/$1/$2')}` ||
			seen.has(data.usfm)
		) {
			throw new Error(`Invalid or duplicate verse explanation identity: ${id} (${data.usfm})`);
		}
		seen.add(data.usfm);
	}
	return briefs;
}

export async function findVerseBrief(usfm: string, locale?: Locale) {
	return (await listVerseBriefs(locale)).find((entry) => entry.data.usfm === usfm);
}

export async function verseBriefFor(usfm: string, locale?: Locale) {
	const brief = await findVerseBrief(usfm, locale);
	return brief ? { ...brief.data, slug: brief.id, html: await marked.parse(brief.body) } : null;
}
