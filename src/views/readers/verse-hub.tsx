import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import Passage from '../../components/Passage';
import CopyrightNotice from '../../components/CopyrightNotice';
import RelatedQuestions from '../../components/RelatedQuestions';
import StatusMessage from '../../components/StatusMessage';
import {
	englishBookStudyPath as bookStudyPath,
	englishChapterStudyPath as chapterStudyPath,
	topicPath,
} from '../../lib/paths';
import { bookNameForChapter, bookNameFromUsfm } from '../../lib/bible/usfm';
import {
	absoluteUrl,
	englishChapterPath as chapterPath,
	englishVersePath as versePath,
	versionPath,
} from '../../lib/urls';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../lib/seo';
import { displayAbbreviation } from '../../lib/bible/version-display';
import type { loadVerseHub } from '../../loaders/readers/verse-hub';

type Model = Awaited<ReturnType<typeof loadVerseHub>>;

export function renderVerseHub(model: Model) {
	const {
		brief,
		hasChapterBrief,
		chapterId,
		verseId,
		bookUsfm,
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
	const httpError = !brief && status >= 500;
	const indexable = Boolean(brief);

	const jsonLd = brief
		? [
				breadcrumbJsonLd(site, [
					{ name: 'BibleHearth', path: '/' },
					{ name: bookNameFromUsfm(bookUsfm), path: bookStudyPath(bookUsfm) },
					{ name: reference, path: canonicalPath },
				]),
				articleJsonLd({
					site,
					path: canonicalPath,
					headline: brief.title,
					description,
					inLanguage: 'en',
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
								name: `${reference} in ${renderings.length} translations`,
								items: renderings.map((item) => ({
									name: `${reference} (${displayAbbreviation(item.version)})`,
									url: absoluteUrl(site, versePath(item.slug, bookUsfm, chapterId, verseId)),
								})),
							}),
						]
					: []),
			]
		: undefined;

	const explanation = brief ? (
		<article className="chapter-notes" aria-labelledby="verse-meaning">
			<h2 id="verse-meaning">Meaning and context</h2>
			<p className="lede">{brief.summary}</p>
			{status === 200 && renderings.length ? (
				<p>
					<a href="#translations">Compare translations</a>
				</p>
			) : null}
			<div dangerouslySetInnerHTML={{ __html: brief.html }} />
			{brief.faqs.length ? (
				<section className="chapter-faq" id="questions">
					<h2>Common questions about {reference}</h2>
					{brief.faqs.map((faq) => (
						<div className="faq-item" key={faq.q}>
							<h3>{faq.q}</h3>
							<p>{faq.a}</p>
						</div>
					))}
				</section>
			) : null}
			<p>
				<a href={chapterStudyPath(bookUsfm, chapterId)}>
					{hasChapterBrief ? 'Read the full' : 'Read the'} {bookNameForChapter(bookUsfm)}{' '}
					{chapterId} {hasChapterBrief ? 'study' : 'commentary'}
				</a>
			</p>
			<section>
				<h3>Sources and further reading</h3>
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
			<aside className="topic-provenance" aria-label="Provenance">
				<p className="muted">
					By <a href="/about#who-runs-this">BibleHearth</a>. Reviewed{' '}
					{brief.reviewedAt.toLocaleDateString('en-US', {
						timeZone: 'UTC',
						year: 'numeric',
						month: 'long',
						day: 'numeric',
					})}
					.
				</p>
				<p className="muted">
					<a href="/about#editorial-process">How we prepare our guides</a>
					{' · '}
					<a href="/about#corrections">Report a correction</a>
				</p>
			</aside>
		</article>
	) : null;

	return (
		<PageLayout
			title={title}
			description={description}
			canonicalPath={httpError ? undefined : canonicalPath}
			noindex={!indexable}
			markdown={indexable}
			prev={previousLink?.href}
			next={nextLink?.href}
			ogType={brief ? 'article' : 'website'}
			publishedTime={brief?.publishedAt}
			modifiedTime={brief?.reviewedAt}
			jsonLd={jsonLd}
		>
			<Breadcrumbs
				items={[
					{ label: 'Home', href: '/' },
					{ label: bookNameFromUsfm(bookUsfm), href: bookStudyPath(bookUsfm) },
					{ label: reference },
				]}
			/>

			<h1>{brief?.title ?? reference}</h1>
			{explanation}

			{status !== 200 || renderings.length === 0 ? (
				<StatusMessage
					variant="notice"
					title="This verse is unavailable"
					message="Scripture could not be loaded right now. Please try again shortly."
				/>
			) : (
				<>
					{brief ? <h2 id="translations">Compare translations</h2> : null}
					<p className="lede">
						{reference} in {renderings.length} English translations. Each links through to the full
						chapter for context.
					</p>

					{renderings.map((item) => (
						<article key={item.version.id} className="verse-card">
							{brief ? (
								<h3>
									<a href={versePath(item.slug, bookUsfm, chapterId, verseId)}>
										{item.version.localized_title || item.version.title} (
										{displayAbbreviation(item.version)})
									</a>
								</h3>
							) : (
								<h2>
									<a href={versePath(item.slug, bookUsfm, chapterId, verseId)}>
										{item.version.localized_title || item.version.title} (
										{displayAbbreviation(item.version)})
									</a>
								</h2>
							)}
							<Passage html={item.passage.content} />
							<p className="muted">
								<a href={chapterPath(item.slug, bookUsfm, chapterId)}>
									Read {bookNameForChapter(bookUsfm)} {chapterId} in{' '}
									{displayAbbreviation(item.version)}
								</a>
								{' · '}
								<a href={versionPath(item.slug)}>About the {displayAbbreviation(item.version)}</a>
							</p>
							<CopyrightNotice version={item.version} />
						</article>
					))}

					{previousLink || nextLink ? (
						<nav className="pager" aria-label="Verse navigation">
							{previousLink ? <a href={previousLink.href}>{previousLink.label}</a> : <span />}
							{nextLink ? <a href={nextLink.href}>{nextLink.label}</a> : <span />}
						</nav>
					) : null}

					<RelatedQuestions heading="Questions about this verse" answers={relatedAnswers} />

					{relatedTopics.length ? (
						<section className="chapter-topics">
							<h2>This verse appears in</h2>
							<ul className="topic-links">
								{relatedTopics.map((topic) => (
									<li key={topic.slug}>
										<a href={topicPath(topic.slug)}>
											Bible verses about {topic.title.toLowerCase()}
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
