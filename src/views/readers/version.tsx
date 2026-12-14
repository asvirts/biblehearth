import { hasLocalizedHubs, hubPath } from '../../lib/i18n/navigation';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import BookList from '../../components/BookList';
import CopyrightNotice from '../../components/CopyrightNotice';
import StatusMessage from '../../components/StatusMessage';
import { truncateWords } from '../../lib/bible/text';
import { versionPath } from '../../lib/urls';
import { strings } from '../../lib/i18n/strings';
import { breadcrumbJsonLd, sitePageJsonLd } from '../../lib/seo';
import { displayAbbreviation } from '../../lib/bible/version-display';
import type { loadVersion } from '../../loaders/readers/version';

type Model = Awaited<ReturnType<typeof loadVersion>>;

export function renderVersion(model: Model) {
	const {
		locale,
		version,
		slug,
		canonicalPath,
		index,
		status,
		edition,
		abbreviation,
		title,
		pageTitle,
		breadcrumbs,
	} = model;
	const site = new URL(model.site);
	const t = strings(locale);
	const ok = status === 200 && Boolean(version) && Boolean(index);
	const description = !ok
		? t.errors.retry
		: edition
			? truncateWords(edition.summary, 155)
			: hasLocalizedHubs(locale.code)
				? `${title}. ${t.reader.chooseBook}`
				: `Read the ${title} by book and chapter, with publisher copyright displayed on every page.`;

	return (
		<PageLayout
			title={ok ? pageTitle : `${t.errors.version} · BibleHearth`}
			description={description}
			lang={locale.htmlLang}
			dir={locale.dir}
			canonicalPath={ok ? canonicalPath : undefined}
			activeNav={!locale.prefix || hasLocalizedHubs(locale.code) ? 'versions' : undefined}
			jsonLd={
				ok && version
					? [
							breadcrumbJsonLd(site, breadcrumbs),
							...(edition
								? [
										sitePageJsonLd({
											site,
											path: canonicalPath,
											type: 'WebPage',
											name: title,
											description,
										}),
									]
								: []),
						]
					: undefined
			}
		>
			{!ok || !version || !index ? (
				<StatusMessage lang={locale.code} title={t.errors.version} message={t.errors.retry} />
			) : (
				<>
					<Breadcrumbs
						label={t.nav.breadcrumb}
						items={[
							{ label: t.home, href: hubPath(locale.code) },
							...(!locale.prefix || hasLocalizedHubs(locale.code)
								? [{ label: t.nav.versions, href: hubPath(locale.code, '/versions') }]
								: []),
							{ label: displayAbbreviation(version) },
						]}
					/>
					<h1>{title}</h1>

					{edition ? (
						<>
							<p className="source-byline">{edition.byline}</p>
							<p className="lede">{edition.summary}</p>

							{edition.about.map((paragraph, idx) => (
								<p key={idx} className="source-about">
									{paragraph}
								</p>
							))}

							<dl className="glossary-list">
								<div className="glossary-item">
									<dt>How it translates</dt>
									<dd>{edition.approach}</dd>
								</div>
								<div className="glossary-item">
									<dt>Reading level</dt>
									<dd>{edition.readingLevel}</dd>
								</div>
								<div className="glossary-item">
									<dt>Best for</dt>
									<dd>{edition.bestFor}</dd>
								</div>
							</dl>

							<p className="source-reading-note">
								<strong>Worth knowing:</strong> {edition.caution}
							</p>

							{edition.compare.length > 0 ? (
								<section>
									<h2>Compare similar translations</h2>
									<dl className="glossary-list">
										{edition.compare.map((item) => (
											<div key={item.slug} className="glossary-item">
												<dt>
													<a href={versionPath(item.slug, locale)}>{item.label}</a>
												</dt>
												<dd>{item.note}</dd>
											</div>
										))}
									</dl>
								</section>
							) : null}

							<h2>Read the {abbreviation} by book</h2>
						</>
					) : (
						<p className="lede">{t.reader.chooseBook}</p>
					)}

					<BookList
						versionSlug={slug}
						books={index.books}
						locale={locale}
						headingLevel={edition ? 3 : 2}
					/>
					<CopyrightNotice lang={locale.code} version={version} />
				</>
			)}
		</PageLayout>
	);
}
