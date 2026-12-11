import type { ResourceHandler } from '../../lib/page/types';
import { isCanonicalLocaleBookSlug, usfmFromLocaleBookSlug } from '../../lib/bible/books';
import { hebrewChapter } from '../../lib/bible/psalms';
import { isNumericChapter } from '../../lib/bible/usfm';
import { absoluteUrl } from '../../lib/bible/urls';
import { chapterBriefIndex, chapterStudyPath } from '../../lib/commentary';
import { MARKDOWN_CACHE_CONTROL } from '../../lib/http';
import { chapterBriefMarkdown, markdownNotFound, markdownResponse } from '../../lib/markdown';

const TWIN_PATH = /^\/([^/]+)\/([^/]+)\.md$/;

export const GET: ResourceHandler = async ({ locals, request, site, url }) => {
	const locale = locals.locale;
	const [, bookSlug, requestedChapter] = locals.localePath.match(TWIN_PATH) ?? [];
	if (!bookSlug || !requestedChapter || !isNumericChapter(requestedChapter)) {
		return markdownNotFound();
	}

	const bookUsfm = usfmFromLocaleBookSlug(locale, bookSlug);
	if (!bookUsfm) {
		return markdownNotFound();
	}

	const hebrew = hebrewChapter(locale, bookUsfm, requestedChapter);
	if (hebrew === null) {
		return markdownNotFound();
	}
	const chapterId = String(hebrew);

	if (!isCanonicalLocaleBookSlug(locale, bookSlug, bookUsfm)) {
		const canonical = `${chapterStudyPath(bookUsfm, chapterId, locale)}.md`;
		return new Response(null, {
			status: 301,
			headers: {
				Location: new URL(canonical, site ?? url).href,
				'Cache-Control': MARKDOWN_CACHE_CONTROL,
			},
		});
	}

	const briefs = await chapterBriefIndex(locale);
	const brief = briefs.get(`${bookUsfm}.${chapterId}`);
	if (!brief) {
		return markdownNotFound();
	}

	return markdownResponse(await chapterBriefMarkdown(brief, site, locale), {
		canonical: absoluteUrl(site, chapterStudyPath(bookUsfm, chapterId, locale)),
		lang: locale.htmlLang,
		request,
	});
};
