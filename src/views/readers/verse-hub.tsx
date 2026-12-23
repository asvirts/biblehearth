import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import Passage from '../../components/Passage';
import CopyrightNotice from '../../components/CopyrightNotice';
import RelatedQuestions from '../../components/RelatedQuestions';
import StatusMessage from '../../components/StatusMessage';
import { topicPath } from '../../lib/paths';
import { absoluteUrl } from '../../lib/urls';
import { articleCopy } from '../../lib/i18n/copy/articles';
import { hubPath } from '../../lib/i18n/navigation';
import { strings } from '../../lib/i18n/strings';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../lib/seo';
import { displayAbbreviation } from '../../lib/bible/version-display';
import type { loadVerseHub } from '../../loaders/readers/verse-hub';

type Model = Awaited<ReturnType<typeof loadVerseHub>>;

export function renderVerseHub(model: Model) {
	const {
		locale,
		alternates,
		brief,
		hasChapterBrief,
		book,
		chapter,
		reviewed,
		reference,
		renderings,
		status,
		canonicalPath,
		title,
		description,
		relatedTopics,
		relatedAnswers,
		previousLink,
		nextLink,
	} = model;
	const site = new URL(model.site);
	const copy = articleCopy(locale.code);
	const t = strings(locale);
	const home = hubPath(locale.code);
	const httpError = !brief && status >= 500;
	const indexable = Boolean(brief);

	const jsonLd = brief
		? [
				breadcrumbJsonLd(site, [
					{ name: 'BibleHearth', path: home },
					...(book.href ? [{ name: book.label, path: book.href }] : []),
					{ name: reference, path: canonicalPath },
				]),
				articleJsonLd({
					site,
					path: canonicalPath,
					headline: brief.title,
					description,
					inLanguage: locale.htmlLang,
					datePublished: brief.publishedAt,
					dateModified: brief.reviewedAt,
					about: brief.entity,
					citation: brief.sources.map(({ title: sourceTitle, url }) => ({
						name: sourceTitle,
						url,
					})),
				}),
				...(brief.faqs.length ? [faqJsonLd(brief.faqs)] : []),
				...(renderings.length
					? [
							itemListJsonLd({
								name: copy.verse.inVersions(reference, renderings.length),
								items: renderings.map((item) => ({
									name: `${reference} (${displayAbbreviation(item.version)})`,
									url: absoluteUrl(site, item.href),
								})),
							}),
						]
					: []),
			]
		: undefined;

	const explanation = brief ? (
		<article className="chapter-notes" aria-labelledby="verse-meaning">
			<h2 id="verse-meaning">{copy.verse.meaning}</h2>
			<p className="lede">{brief.summary}</p>
			{status === 200 && renderings.length ? (
				<p>
					<a href="#translations">{copy.verse.compare}</a>
				</p>
			) : null}
			<div dangerouslySetInnerHTML={{ __html: brief.html }} />
			{brief.faqs.length ? (
				<section className="chapter-faq" id="questions">
					<h2>{copy.faqs(reference)}</h2>
					{brief.faqs.map((faq) => (
						<div className="faq-item" key={faq.q}>
							<h3>{faq.q}</h3>
							<p>{faq.a}</p>
						</div>
					))}
				</section>
			) : null}
			{chapter.href ? (
				<p>
					<a href={chapter.href}>
						{hasChapterBrief
							? copy.verse.study(chapter.label)
							: t.reader.readCommentary(chapter.label)}
					</a>
				</p>
			) : null}
			<section>
				<h3>{copy.verse.sources}</h3>
				<ul>
					{brief.sources.map((source) => (
						<li key={source.url}>
							<a href={source.url} rel="noopener noreferrer">
								{source.title}
							</a>
						</li>
					))}
				</ul>
			</section>
			{locale.prefix ? (
				<aside className="topic-provenance" aria-label={t.nav.aboutStudy}>
					<p className="muted">{copy.provenance(reviewed)}</p>
				</aside>
			) : (
				<aside className="topic-provenance" aria-label="Provenance">
					<p className="muted">
						By <a href="/about#who-runs-this">BibleHearth</a>. Reviewed {reviewed}.
					</p>
					<p className="muted">
						<a href="/about#editorial-process">How we prepare our guides</a>
						{' · '}
						<a href="/about#corrections">Report a correction</a>
					</p>
				</aside>
			)}
		</article>
	) : null;

	return (
		<PageLayout
			title={title}
			description={description}
			canonicalPath={httpError ? undefined : canonicalPath}
			noindex={!indexable}
			markdown={indexable}
			lang={locale.htmlLang}
			dir={locale.dir}
			alternates={alternates}
			prev={previousLink?.href}
			next={nextLink?.href}
			ogType={brief ? 'article' : 'website'}
			publishedTime={brief?.publishedAt}
			modifiedTime={brief?.reviewedAt}
			jsonLd={jsonLd}
		>
			<Breadcrumbs
				label={t.nav.breadcrumb}
				items={[
					{ label: t.home, href: home },
					book,
					{ label: reference },
				]}
			/>

			<h1>{brief?.title ?? reference}</h1>
			{explanation}

			{status !== 200 || renderings.length === 0 ? (
				<StatusMessage
					variant="notice"
					title={copy.verse.unavailable}
					message={copy.verse.retry}
				/>
			) : (
				<>
					{brief ? <h2 id="translations">{copy.verse.compare}</h2> : null}
					<p className="lede">{copy.verse.versionsIntro(reference, renderings.length)}</p>

					{renderings.map((item) => (
						<article key={item.version.id} className="verse-card">
							{brief ? (
								<h3>
									<a href={item.href}>
										{item.version.localized_title || item.version.title} (
										{displayAbbreviation(item.version)})
									</a>
								</h3>
							) : (
								<h2>
									<a href={item.href}>
										{item.version.localized_title || item.version.title} (
										{displayAbbreviation(item.version)})
									</a>
								</h2>
							)}
							<Passage html={item.passage.content} />
							<p className="muted">
								<a href={item.chapterHref}>
									{copy.verse.readIn(chapter.label, displayAbbreviation(item.version))}
								</a>
								{' · '}
								<a href={item.aboutHref}>
									{copy.verse.aboutVersion(displayAbbreviation(item.version))}
								</a>
							</p>
							<CopyrightNotice lang={locale.code} version={item.version} />
						</article>
					))}

					{previousLink || nextLink ? (
						<nav className="pager" aria-label="Verse navigation">
							{previousLink ? <a href={previousLink.href}>{previousLink.label}</a> : <span />}
							{nextLink ? <a href={nextLink.href}>{nextLink.label}</a> : <span />}
						</nav>
					) : null}

					<RelatedQuestions
						heading={copy.verse.questions}
						answers={relatedAnswers}
						locale={locale}
					/>

					{relatedTopics.length ? (
						<section className="chapter-topics">
							<h2>{copy.verse.appearsIn}</h2>
							<ul className="topic-links">
								{relatedTopics.map((topic) => (
									<li key={topic.slug}>
										<a href={topicPath(topic.slug, locale)}>
											{copy.versesAbout(topic.subject ?? topic.title.toLowerCase())}
										</a>
									</li>
								))}
							</ul>
						</section>
					) : null}
				</>
			)}
		</PageLayout>
	);
}
