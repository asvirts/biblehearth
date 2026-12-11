import type { ResourceHandler } from '../../../../lib/page/types';
import {
	isCanonicalBookSlug,
	isNumericChapter,
	isNumericVerse,
	usfmFromBookSlug,
	verseUsfm,
} from '../../../../lib/bible/usfm';
import { absoluteUrl, verseHubPath } from '../../../../lib/bible/urls';
import { MARKDOWN_CACHE_CONTROL } from '../../../../lib/http';
import { markdownNotFound, markdownResponse, verseBriefMarkdown } from '../../../../lib/markdown';
import { listVerseBriefs } from '../../../../lib/verse-briefs';

/** `/verse/isaiah/41/10.md` — original verse explanation without licensed Scripture. */
export const GET: ResourceHandler = async ({ params, request, site, url }) => {
	const { book, chapter, verse } = params;
	if (!book || !chapter || !verse || !isNumericChapter(chapter) || !isNumericVerse(verse)) {
		return markdownNotFound();
	}

	const bookUsfm = usfmFromBookSlug(book);
	if (!bookUsfm) {
		return markdownNotFound();
	}

	const usfm = verseUsfm(bookUsfm, chapter, verse);
	const canonicalPath = verseHubPath(usfm);
	if (!canonicalPath) {
		return markdownNotFound();
	}

	if (!isCanonicalBookSlug(book, bookUsfm)) {
		return new Response(null, {
			status: 301,
			headers: {
				Location: new URL(`${canonicalPath}.md`, site ?? url).href,
				'Cache-Control': MARKDOWN_CACHE_CONTROL,
			},
		});
	}

	const entry = (await listVerseBriefs()).find((item) => item.data.usfm === usfm);
	if (!entry) {
		return markdownNotFound();
	}

	return markdownResponse(await verseBriefMarkdown(entry, site), {
		canonical: absoluteUrl(site, canonicalPath),
		lang: 'en',
		request,
	});
};
