import type { ResourceHandler } from '../../../../lib/page/types';
import { isCanonicalLocaleBookSlug, usfmFromLocaleBookSlug } from '../../../../lib/bible/books';
import { hebrewChapter } from '../../../../lib/bible/psalms';
import { isNumericChapter, isNumericVerse, verseUsfm } from '../../../../lib/bible/usfm';
import { absoluteUrl, localeVerseHubPath } from '../../../../lib/bible/urls';
import { MARKDOWN_CACHE_CONTROL } from '../../../../lib/http';
import { markdownNotFound, markdownResponse, verseBriefMarkdown } from '../../../../lib/markdown';
import { findVerseBrief } from '../../../../lib/verse-briefs';

/** `/verse/isaiah/41/10.md` — original verse explanation without licensed Scripture. */
export const GET: ResourceHandler = async ({ locals, params, request, site, url }) => {
	const { locale } = locals;
	const { book, chapter, verse } = params;
	if (!book || !chapter || !verse || !isNumericChapter(chapter) || !isNumericVerse(verse)) {
		return markdownNotFound();
	}

	const bookUsfm = usfmFromLocaleBookSlug(locale, book);
	const hebrew = bookUsfm ? hebrewChapter(locale, bookUsfm, chapter) : null;
	if (!bookUsfm || hebrew === null) {
		return markdownNotFound();
	}

	const usfm = verseUsfm(bookUsfm, String(hebrew), verse);
	const canonicalPath = localeVerseHubPath(usfm, locale);
	if (!canonicalPath) {
		return markdownNotFound();
	}

	if (!isCanonicalLocaleBookSlug(locale, book, bookUsfm)) {
		return new Response(null, {
			status: 301,
			headers: {
				Location: new URL(`${canonicalPath}.md`, site ?? url).href,
				'Cache-Control': MARKDOWN_CACHE_CONTROL,
			},
		});
	}

	const entry = await findVerseBrief(usfm, locale);
	if (!entry) {
		return markdownNotFound();
	}

	return markdownResponse(await verseBriefMarkdown(entry, site, locale), {
		canonical: absoluteUrl(site, canonicalPath),
		lang: locale.htmlLang,
		request,
	});
};
