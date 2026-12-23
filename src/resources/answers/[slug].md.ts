import type { ResourceHandler } from '../../lib/page/types';
import { answerPath, findAnswer } from '../../lib/answers';
import { absoluteUrl } from '../../lib/bible/urls';
import { answerMarkdown, markdownNotFound, markdownResponse } from '../../lib/markdown';

/** `/answers/nephilim-in-the-bible.md` — every reading and its objection. */
export const GET: ResourceHandler = async ({ locals, params, request, site }) => {
	const { locale } = locals;
	const slug = params.slug;
	if (!slug) {
		return markdownNotFound();
	}

	const answer = await findAnswer(slug, locale);
	if (!answer) {
		return markdownNotFound();
	}

	return markdownResponse(await answerMarkdown(answer, site, locale), {
		canonical: absoluteUrl(site, answerPath(answer.id, locale)),
		lang: locale.htmlLang,
		request,
	});
};
