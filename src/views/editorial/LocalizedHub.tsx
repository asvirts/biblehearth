import Breadcrumbs from '../../components/Breadcrumbs';
import PageLayout from '../../components/PageLayout';
import { hubPath } from '../../lib/i18n/navigation';
import { strings } from '../../lib/i18n/strings';
import { breadcrumbJsonLd, collectionPageJsonLd } from '../../lib/seo';
import type { loadLocalizedHub } from '../../loaders/editorial/LocalizedHub';

const copy = {
	pt: {
		'/': [
			'Leia e entenda a Bíblia em português',
			'Escolha uma versão da Bíblia para ler ou comece com um estudo. Cada estudo traz um roteiro de leitura, palavras explicadas e perguntas sobre o texto.',
		],
		'/study': [
			'Estudos bíblicos por capítulo',
			'Escolha um livro ou vá direto ao capítulo. Acompanhe o texto versículo por versículo e veja como as ideias se ligam do começo ao fim.',
		],
		'/topics': [
			'Estudos bíblicos por tema',
			'Que assunto você quer conhecer melhor? Escolha um tema para encontrar os capítulos que tratam dele e ler cada passagem em seu contexto.',
		],
		'/answers': [
			'Perguntas e respostas sobre a Bíblia',
			'Escolha uma pergunta para ir direto à resposta no estudo do capítulo. Ali você também pode ler a passagem completa.',
		],
	},
	es: {
		'/': [
			'Lee y entiende la Biblia en español',
			'Elige una versión de la Biblia para leer o empieza con un estudio. Cada estudio incluye un recorrido por el texto, un glosario y respuestas a preguntas frecuentes.',
		],
		'/study': [
			'Estudios bíblicos por capítulo',
			'Elige un libro o ve directamente al capítulo. Recorre el texto versículo por versículo y descubre cómo se relacionan las ideas de principio a fin.',
		],
		'/topics': [
			'Estudios bíblicos por tema',
			'¿Qué tema te interesa? Elige uno para encontrar los capítulos que hablan de él y leer cada pasaje en su contexto.',
		],
		'/answers': [
			'Preguntas y respuestas sobre la Biblia',
			'Elige una pregunta para ir directamente a la respuesta en el estudio del capítulo. Allí también podrás leer el pasaje completo.',
		],
	},
} as const;

export function LocalizedHub(model: Awaited<ReturnType<typeof loadLocalizedHub>>) {
	const { locale, lang, path, canonicalPath, sections } = model;
	const site = new URL(model.site);
	const t = strings(locale);
	const [title, description] = copy[lang][path];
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
