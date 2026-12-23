import type { ResourceHandler } from '../../lib/page/types';
import { absoluteUrl } from '../../lib/bible/urls';
import { markdownNotFound, markdownResponse, topicMarkdown } from '../../lib/markdown';
import { findTopic, topicPath } from '../../lib/topics';

/** `/topics/anxiety.md` — the verse selection and its explanations, ours alone. */
export const GET: ResourceHandler = async ({ locals, params, request, site }) => {
	const { locale } = locals;
	const slug = params.slug;
	if (!slug) {
		return markdownNotFound();
	}

	const topic = await findTopic(slug, locale);
	if (!topic) {
		return markdownNotFound();
	}

	return markdownResponse(await topicMarkdown(topic, site, locale), {
		canonical: absoluteUrl(site, topicPath(topic.id, locale)),
		lang: locale.htmlLang,
		request,
	});
};
