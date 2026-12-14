import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import StatusMessage from '../../components/StatusMessage';
import { absoluteUrl } from '../../lib/urls';
import { hasLocalizedHubs, hubPath } from '../../lib/i18n/navigation';
import { strings } from '../../lib/i18n/strings';
import { breadcrumbJsonLd, collectionPageJsonLd, itemListJsonLd } from '../../lib/seo';
import type { loadVersions } from '../../loaders/readers/versions';

type Model = Awaited<ReturnType<typeof loadVersions>>;

export function renderVersions(model: Model) {
	const { status, locale, listed } = model;
	const site = new URL(model.site);
	const ok = status === 200;
	if (hasLocalizedHubs(locale.code)) {
		const t = strings(locale);
		const home = hubPath(locale.code);
		const path = hubPath(locale.code, '/versions');
		const portuguese = locale.code === 'pt';
		const title = portuguese
			? 'Versões da Bíblia em português'
			: 'Versiones de la Biblia en español';
		const description = portuguese
			? 'Escolha uma versão da Bíblia em português. Depois, selecione o livro e o capítulo que deseja ler.'
			: 'Elige una versión de la Biblia en español. Después, selecciona el libro y el capítulo que quieras leer.';
		return (
			<PageLayout
				title={`${title} | BibleHearth`}
				description={description}
				canonicalPath={ok ? path : undefined}
				lang={locale.htmlLang}
				dir={locale.dir}
				activeNav="versions"
				jsonLd={
					ok
						? [
								breadcrumbJsonLd(site, [
									{ name: 'BibleHearth', path: home },
									{ name: t.nav.versions, path },
								]),
								collectionPageJsonLd({
									site,
									path,
									name: title,
									description,
									inLanguage: locale.htmlLang,
								}),
							]
						: undefined
				}
			>
				<Breadcrumbs
					label={t.nav.breadcrumb}
					items={[{ label: t.home, href: home }, { label: t.nav.versions }]}
				/>
				{ok ? (
					<>
						<h1>{title}</h1>
						<p className="lede">{description}</p>
						<div className="version-grid">
							{listed.map((item) => (
								<a key={item.slug} className="tile" href={item.path}>
									<span className="tile-kicker">{item.abbr}</span>
									{item.name}
								</a>
							))}
						</div>
					</>
				) : (
					<StatusMessage
						lang={locale.code}
						title={title}
						message={
							portuguese
								? 'Não foi possível carregar as versões. Tente novamente em alguns minutos.'
								: 'No se pudieron cargar las versiones. Vuelve a intentarlo en unos minutos.'
						}
					/>
				)}
			</PageLayout>
		);
	}
	const description =
		'Every English Bible translation on BibleHearth, compared: how literal each one is, how easy it is to read, and which to choose when you are starting out.';
	const compared = listed.filter((item) => item.style || item.grade || item.bestFor);

	return (
		<PageLayout
			title="Compare Bible Translations | Which One Should You Read?"
			description={description}
			canonicalPath={ok ? '/versions' : undefined}
			activeNav="versions"
			jsonLd={
				ok
					? [
							breadcrumbJsonLd(site, [
								{ name: 'BibleHearth', path: '/' },
								{ name: 'Versions', path: '/versions' },
							]),
							collectionPageJsonLd({
								site,
								path: '/versions',
								name: 'English Bible translations on BibleHearth',
								description,
							}),
							...(listed.length
								? [
										itemListJsonLd({
											name: 'English Bible translations on BibleHearth',
											items: listed.map((item) => ({
												name: item.name,
												url: absoluteUrl(site, item.path),
											})),
										}),
									]
								: []),
						]
					: undefined
			}
		>
			{!ok ? (
				<StatusMessage
					title="Versions are unavailable"
					message="The Bible catalog could not be loaded right now."
				/>
			) : (
				<div className="stack">
					<section>
						<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Versions' }]} />
						<h1>Which Bible translation should you read?</h1>
						<p className="lede">
							Every translation here was produced from the Hebrew and Greek by a team of scholars.
							They tell the same story, but they make different choices about wording and
							readability. Those choices can help you find a Bible that fits the way you read.
						</p>
					</section>

					{compared.length > 0 ? (
						<section>
							<h2>Translations at a glance</h2>
							<div className="table-wrap">
								<table className="comparison-table">
									<thead>
										<tr>
											<th scope="col">Translation</th>
											<th scope="col">Style</th>
											<th scope="col">Reading level</th>
											<th scope="col">Best for</th>
										</tr>
									</thead>
									<tbody>
										{compared.map((item) => (
											<tr key={item.slug}>
												<td>
													<a href={item.path}>
														<strong>{item.abbr}</strong> — {item.name}
													</a>
												</td>
												<td>{item.style ?? '—'}</td>
												<td>{item.grade ?? '—'}</td>
												<td>{item.bestFor ?? '—'}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</section>
					) : null}

					<section>
						<h2>The main difference between translations</h2>
						<p>
							Translators decide how closely to follow the original wording and how naturally the
							result should read in English. Staying close to the wording lets you see more of the
							original structure, though the English may feel stiff. Smoother translations are
							easier to follow, but some of the translators' decisions become less visible.
						</p>
						<p>
							No translation does only one of these. Each one sits at a different point between
							them, and that is what the labels below are describing. “Formal” means it stays close
							to the wording. “Balanced” means it moves between the two. “Simplified” means it has
							been restated in the shortest sentences that will carry the meaning.
						</p>
					</section>

					<section>
						<h2>Accuracy and reading level</h2>
						<p>
							Every translation on this page is a serious translation. Their teams sometimes make
							different judgments when the original wording allows more than one clear English
							rendering.
						</p>
						<p>
							Reading level tells you how long the sentences are and how familiar the vocabulary is.
							A third-grade reading level uses shorter sentences; it is not a lesser Bible. Many
							adults find that a simpler translation helps them read whole books without losing the
							thread.
						</p>
					</section>

					<section>
						<h2>How to choose</h2>
						<p>
							If you have not read much of the Bible, try the NIV. Choose the NIrV if you prefer
							even shorter sentences. A formal translation can help when you want to study how a
							sentence is built. The Amplified is most useful when you are slowing down over a
							single verse.
						</p>
						<p>
							And read more than one. The cheapest way to find out whether a verse means what you
							think it means is to read it in a translation that words it differently.
						</p>
					</section>

					<section>
						<h2>The translations</h2>
						<div className="version-grid">
							{listed.map((item) => (
								<a key={item.slug} className="tile" href={item.path}>
									<span className="tile-kicker">{item.abbr}</span>
									{item.name}
									{item.style || item.grade ? (
										<span className="muted">
											{' '}
											· {[item.style, item.grade].filter(Boolean).join(' · ')}
										</span>
									) : null}
								</a>
							))}
						</div>
						<p>
							Each translation has its own page with its history, approach, reading level, best
							uses, and limitations.
						</p>
					</section>
				</div>
			)}
		</PageLayout>
	);
}
