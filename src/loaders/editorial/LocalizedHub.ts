import { bookName } from '../../lib/bible/books';
import { CANON_ORDER } from '../../lib/bible/chapters';
import { localeReference } from '../../lib/bible/refs';
import { bookStudyPath, chapterStudyPath, listChapterBriefs } from '../../lib/commentary';
import { READER_CACHE_CONTROL, setCacheControl } from '../../lib/http';
import { hasLocalizedHubs, hubPath, isHubPath, questionId } from '../../lib/i18n/navigation';
import { studyTopics } from '../../lib/i18n/study-topics';
import type { PageContext } from '../../lib/page/types';

type Group = {
	id: string;
	title: string;
	href?: string;
	links: { href: string; label: string }[];
};

/** All four directories work from the authored collection, even during a reader outage. */
export async function loadLocalizedHub(context: PageContext) {
	const { locale, localePath: path } = context.locals;
	const lang = locale.code;
	if (!hasLocalizedHubs(lang) || !isHubPath(path) || path === '/versions') {
		return context.notFound();
	}
	const briefs = await listChapterBriefs(locale);
	if (!briefs.length) return context.notFound();
	setCacheControl(context.response, READER_CACHE_CONTROL);

	const groups = new Map<string, Group>();
	const add = (group: Omit<Group, 'links'>, label: string, href: string) => {
		if (!groups.has(group.id)) groups.set(group.id, { ...group, links: [] });
		groups.get(group.id)!.links.push({ label, href });
	};
	const collator = new Intl.Collator(lang, { numeric: true });
	const ordered = briefs.sort((a, b) => {
		const [aBook = ''] = a.data.usfm.split('.');
		const [bBook = ''] = b.data.usfm.split('.');
		return (
			CANON_ORDER.indexOf(aBook) - CANON_ORDER.indexOf(bBook) ||
			collator.compare(a.data.usfm, b.data.usfm)
		);
	});
	for (const { data } of ordered) {
		const [book = '', chapter = ''] = data.usfm.split('.');
		const href = chapterStudyPath(book, chapter, locale);
		const reference = localeReference(locale, data.usfm);
		if (path === '/study') {
			add(
				{ id: book, title: bookName(locale, book), href: bookStudyPath(book, locale) },
				data.title,
				href,
			);
		} else if (path === '/topics') {
			for (const topic of studyTopics(lang, data.relatedTopics)) {
				add({ id: topic.slug, title: topic.title }, data.title, href);
			}
		} else if (path === '/answers') {
			data.faqs.forEach(({ q }, index) => {
				add({ id: data.usfm, title: reference, href }, q, `${href}#${questionId(index)}`);
			});
		} else {
			add(
				{ id: 'chapters', title: lang === 'pt' ? 'Estudos por capítulo' : 'Estudios por capítulo' },
				reference,
				href,
			);
			if (['PSA.23', 'JHN.3', 'PHP.4'].includes(data.usfm) && data.faqs[0]) {
				add(
					{ id: 'questions', title: lang === 'pt' ? 'Por onde começar?' : '¿Por dónde empezar?' },
					data.faqs[0].q,
					`${href}#${questionId(0)}`,
				);
			}
		}
	}
	const sections = [...groups.values()];
	if (path === '/topics') sections.sort((a, b) => collator.compare(a.title, b.title));
	return {
		site: context.site.href,
		locale,
		lang,
		path,
		canonicalPath: hubPath(lang, path),
		sections,
	};
}
