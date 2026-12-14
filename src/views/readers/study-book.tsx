import { hasLocalizedHubs, hubPath } from '../../lib/i18n/navigation';
import { strings } from '../../lib/i18n/strings';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import StatusMessage from '../../components/StatusMessage';
import ExternalStudyLinks from '../../components/ExternalStudyLinks';
import { attributionLine } from '../../lib/commentary/sources';
import { breadcrumbJsonLd, creativeWorkJsonLd } from '../../lib/seo';
import type { loadStudyBook } from '../../loaders/readers/study-book';

type Model = Awaited<ReturnType<typeof loadStudyBook>>;

export function renderStudyBook(model: Model) {
	const {
		locale,
		bookSlug,
		bookName,
		total,
		canonicalPath,
		overviews,
		chapters,
		briefedCount,
		indexable,
		alternates,
		externalLinks,
		title,
		description,
	} = model;
	const site = new URL(model.site);
	const t = strings(locale);
	const localized = hasLocalizedHubs(locale.code);
	return (
		<PageLayout
			title={title}
			description={description}
			canonicalPath={canonicalPath}
			activeNav="study"
			noindex={!indexable}
			lang={locale.htmlLang}
			dir={locale.dir}
			alternates={alternates}
			jsonLd={
				indexable
					? [
							breadcrumbJsonLd(site, [
								{ name: 'BibleHearth', path: hubPath(locale.code) },
								{ name: t.studyHub, path: hubPath(locale.code, '/study') },
								{ name: bookName, path: canonicalPath },
							]),
							creativeWorkJsonLd({
								name: t.book.schemaName(bookName),
								description,
								inLanguage: locale.htmlLang,
							}),
						]
					: undefined
			}
		>
			<Breadcrumbs
				label={t.nav.breadcrumb}
				items={[
					{ label: t.home, href: hubPath(locale.code) },
					{ label: t.studyHub, href: hubPath(locale.code, '/study') },
					{ label: bookName },
				]}
			/>

			<h1>{bookName}</h1>

			<p className="lede">{t.book.lede(bookName, total, briefedCount)}</p>

			{!localized ? (
				<section>
					<h2>{t.book.chaptersIn(bookName)}</h2>
					<div className="chapter-grid">
						{chapters.map((chapter) =>
							locale.prefix && !chapter.brief ? (
								<span key={chapter.id} className="tile tile-unwritten">
									{chapter.label}
								</span>
							) : (
								<a
									key={chapter.id}
									className={chapter.brief ? 'tile tile-briefed' : 'tile'}
									href={chapter.href}
									title={chapter.brief?.data.title}
									data-va="chapter-tile"
									data-va-chapter={`${bookSlug}/${chapter.id}`}
									data-va-briefed={chapter.brief ? 'yes' : 'no'}
								>
									{chapter.label}
								</a>
							),
						)}
					</div>
					{briefedCount ? <p className="muted">{t.book.writtenNote}</p> : null}
				</section>
			) : null}

			{briefedCount ? (
				<section>
					<h2>{t.book.writtenIn(bookName)}</h2>
					<ul className="topic-links">
						{chapters
							.filter((chapter) => chapter.brief)
							.map((chapter) => (
								<li key={chapter.id}>
									<a
										href={chapter.href}
										data-va={localized ? 'chapter-tile' : undefined}
										data-va-chapter={localized ? `${bookSlug}/${chapter.id}` : undefined}
										data-va-briefed={localized ? 'yes' : undefined}
									>
										{chapter.brief?.data.title}
									</a>
								</li>
							))}
					</ul>
				</section>
			) : null}

			{localized ? (
				<p>
					<a href={hubPath(locale.code, '/versions')}>{t.nav.chooseVersion}</a>
				</p>
			) : null}

			{overviews.length ? (
				<section className="book-overviews">
					<h2>What the book of {bookName} is about</h2>
					<p className="muted">
						Each commentary's own introduction to {bookName}, in full. Tyndale is the plainest read;
						the other two are older.
					</p>
					{overviews.map((overview) => (
						<section key={overview.source.id} className="commentary-source">
							<h3>{overview.source.name}</h3>
							<p className="source-byline">{overview.source.byline}</p>
							<details className="commentary-body">
								<summary>
									Read {overview.source.name}'s introduction to {bookName}
								</summary>
								{overview.introduction.map((paragraph, index) => (
									<p key={index} dangerouslySetInnerHTML={{ __html: paragraph }} />
								))}
							</details>
							<p className="commentary-attribution">
								{attributionLine(overview.source)}{' '}
								<a
									href={overview.source.license.url}
									rel="license nofollow noopener"
									target="_blank"
								>
									{overview.source.license.name}
									<span className="sr-only"> (opens in a new tab)</span>
								</a>
							</p>
						</section>
					))}
				</section>
			) : locale.prefix ? null : (
				<StatusMessage
					variant="notice"
					title="Book introductions are temporarily unavailable"
					message="The commentary introductions could not be loaded. The chapter pages above still work."
				/>
			)}

			<ExternalStudyLinks links={externalLinks} reference={bookName} />
		</PageLayout>
	);
}
