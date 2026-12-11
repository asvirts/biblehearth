import type { ResourceHandler } from '../../lib/page/types';
import { absoluteUrl } from '../../lib/bible/urls';
import { getEntry } from '../../lib/content';
import { markdownNotFound, markdownResponse, topicMarkdown } from '../../lib/markdown';
import { topicPath } from '../../lib/topics';

/** `/topics/anxiety.md` — the verse selection and its explanations, ours alone. */
export const GET: ResourceHandler = async ({ params, request, site }) => {
	const slug = params.slug;
	if (!slug) {
		return markdownNotFound();
	}

	const topic = await getEntry('topics', slug);
	if (!topic || topic.data.draft) {
		return markdownNotFound();
	}

	return markdownResponse(await topicMarkdown(topic, site), {
		canonical: absoluteUrl(site, topicPath(topic.id)),
		lang: 'en',
		request,
	});
};
