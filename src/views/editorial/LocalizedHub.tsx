import Breadcrumbs from '../../components/Breadcrumbs';
import PageLayout from '../../components/PageLayout';
import { hubPath } from '../../lib/i18n/navigation';
import { strings } from '../../lib/i18n/strings';
import { breadcrumbJsonLd, collectionPageJsonLd } from '../../lib/seo';
import type { loadLocalizedHub } from '../../loaders/editorial/LocalizedHub';

export function LocalizedHub(model: Awaited<ReturnType<typeof loadLocalizedHub>>) {
	const { locale, lang, path, canonicalPath, title, description, sections } = model;
	const site = new URL(model.site);
	const t = strings(locale);
	const active = (
		{ '/': undefined, '/study': 'study', '/topics': 'topics', '/answers': 'answers' } as const
	)[path];
	const home = hubPath(lang);
	return (
		<PageLayout
			title={`${title} | BibleHearth`}
			description={description}
			canonicalPath={canonicalPath}
			activeNav={active}
			lang={locale.htmlLang}
			dir={locale.dir}
			jsonLd={[
				collectionPageJsonLd({
					site,
					path: canonicalPath,
					name: title,
					description,
					inLanguage: lang,
				}),
				...(active
					? [
							breadcrumbJsonLd(site, [
								{ name: 'BibleHearth', path: home },
								{ name: t.nav[active], path: canonicalPath },
							]),
						]
					: []),
			]}
		>
			{active ? (
				<Breadcrumbs
					label={t.nav.breadcrumb}
					items={[{ label: t.home, href: home }, { label: t.nav[active] }]}
				/>
			) : null}
			<h1>{title}</h1>
			<p className="lede">{description}</p>
			{path === '/' ? (
				<a className="cta" href={hubPath(lang, '/versions')}>
					{t.nav.chooseVersion}
				</a>
			) : null}
			{sections.length > 1 && active ? (
				<nav className="brief-jump" aria-label={t.onThisPage}>
					{sections.map(({ id, title }) => (
						<a key={id} href={`#${id}`}>
							{title}
						</a>
					))}
				</nav>
			) : null}
			{sections.map((section) => (
				<section key={section.id} id={section.id}>
					<h2>{section.href ? <a href={section.href}>{section.title}</a> : section.title}</h2>
					<ul className={path === '/' ? 'topic-links' : undefined}>
						{section.links.map((link) => (
							<li key={link.href}>
								<a href={link.href}>{link.label}</a>
							</li>
						))}
					</ul>
				</section>
			))}
		</PageLayout>
	);
}
