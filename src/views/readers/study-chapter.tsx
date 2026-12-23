import { hubPath } from '../../lib/i18n/navigation';
import { Fragment } from 'react';
import { articleCopy } from '../../lib/i18n/copy/articles';
import { strings } from '../../lib/i18n/strings';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import ChapterBriefBody from '../../components/ChapterBriefBody';
import CommentarySourceBlock from '../../components/CommentarySourceBlock';
import CopyrightNotice from '../../components/CopyrightNotice';
import ExternalStudyLinks from '../../components/ExternalStudyLinks';
import Passage from '../../components/Passage';
import RelatedQuestions from '../../components/RelatedQuestions';
import StatusMessage from '../../components/StatusMessage';
import { displayAbbreviation } from '../../lib/bible/version-display';
import { articleShareFields } from '../../lib/images/og';
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from '../../lib/seo';
import { topicPath } from '../../lib/paths';
import type { loadStudyChapter } from '../../loaders/readers/study-chapter';

type Model = Awaited<ReturnType<typeof loadStudyChapter>>;

export function renderStudyChapter(model: Model) {
	const {
		site: siteHref,
		locale,
		bookUsfm,
		chapterId,
		bookName,
		bookHref,
		reference,
		canonicalPath,
		displayNumber,
		commentaries,
		brief,
		alternates,
		numbering,
		version,
		readerLinks,
		passages,
		chapterText,
		shownSlug,
		otherVersions,
		chapterAnswers,
		relatedTopics,
		relatedStudies,
		externalLinks,
		firstSourceAnchor,
		heading,
		title,
		description,
		indexable,
		share,
		citations,
		reviewed,
		ogType,
		bodyHtml,
		keyVerseLabels,
		previousStudy,
		nextStudy,
	} = model;
	const site = new URL(siteHref);
	const t = strings(locale);

	const jsonLd = brief
		? [
				breadcrumbJsonLd(site, [
					{ name: 'BibleHearth', path: hubPath(locale.code) },
					{ name: t.studyHub, path: hubPath(locale.code, '/study') },
					{ name: bookName, path: bookHref },
					{ name: reference, path: canonicalPath },
				]),
				articleJsonLd({
					site,
					path: canonicalPath,
					headline: heading,
					description,
					inLanguage: locale.htmlLang,
					datePublished: brief.data.publishedAt,
					dateModified: brief.data.reviewedAt,
					about: brief.data.entity,
					citation: citations,
					...articleShareFields(share),
				}),
				faqJsonLd(brief.data.faqs),
			]
		: undefined;

	return (
		<PageLayout
			title={title}
			description={description}
			canonicalPath={canonicalPath}
			activeNav="study"
			noindex={!indexable}
			markdown={indexable}
			lang={locale.htmlLang}
			dir={locale.dir}
			alternates={alternates}
			prev={previousStudy?.href}
			next={nextStudy?.href}
			image={share?.image}
			imageWidth={share?.imageWidth}
			imageHeight={share?.imageHeight}
			imageAlt={share?.imageAlt}
			ogType={ogType}
			publishedTime={brief?.data.publishedAt}
			modifiedTime={brief?.data.reviewedAt}
			jsonLd={jsonLd}
		>
			<Breadcrumbs
				label={t.nav.breadcrumb}
				items={[
					{ label: t.home, href: hubPath(locale.code) },
					{ label: t.studyHub, href: hubPath(locale.code, '/study') },
					{ label: bookName, href: bookHref },
					{ label: displayNumber },
				]}
			/>

			<h1>{heading}</h1>

			{numbering ? (
				<p className="numbering-note">
					{numbering.shared
						? t.psalmNumberingShared(numbering.hebrew, numbering.septuagint)
						: t.psalmNumbering(numbering.hebrew)}
				</p>
			) : null}

			{model.textUnavailable ? <p className="muted">{t.textMissing}</p> : null}

			{!chapterText && readerLinks.length ? (
				<p className="read-in">
					{t.readIn(reference)}{' '}
					{readerLinks.map((link, index) => (
						<Fragment key={link.slug}>
							{index > 0 ? ' · ' : ''}
							<a
								href={link.href}
								data-va="translation-switch"
								data-va-to={link.slug}
								data-va-from="none"
							>
								{link.label}
							</a>
						</Fragment>
					))}
				</p>
			) : null}

			{brief ? (
				<ChapterBriefBody
					brief={brief}
					version={version}
					passages={passages}
					reference={reference}
					relatedTopics={relatedTopics}
					firstSourceAnchor={firstSourceAnchor}
					hasFullText={Boolean(chapterText)}
					keyVerseLabels={keyVerseLabels}
					readerVerseLinks={model.readerVerseLinks}
					locale={locale}
				>
					{chapterText ? (
						<section className="chapter-text" id="text">
							<h2>
								{reference}
								{version ? ` (${displayAbbreviation(version)})` : ''}
							</h2>
							<Passage html={chapterText.content} />
							{otherVersions.length ? (
								<p className="read-in">
									{t.readInOther(reference)}{' '}
									{otherVersions.map((link, index) => (
										<Fragment key={link.slug}>
											{index > 0 ? ' · ' : ''}
											<a
												href={link.href}
												data-va="translation-switch"
												data-va-to={link.slug}
												data-va-from={shownSlug}
											>
												{link.label}
											</a>
										</Fragment>
									))}
								</p>
							) : null}
							{version ? <CopyrightNotice lang={locale.code} version={version} /> : null}
						</section>
					) : null}
				</ChapterBriefBody>
			) : (
				<p className="lede">
					An original study of {reference} is still in progress. You can read notes from three
					commentaries below. Tyndale is the best place to begin if you prefer clear, modern
					English.
				</p>
			)}

			{bodyHtml !== null ? (
				<section className="chapter-notes">
					<div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
				</section>
			) : null}

			{commentaries.length ? (
				<div className="commentary-stack">
					<h2 className="commentary-stack-heading">{t.commentaries(reference)}</h2>
					<p className="muted">
						Each commentary appears in full with its author and license. Scripture references link
						to the corresponding verse on BibleHearth. The oldest commentary appears last.
					</p>
					{commentaries.map((entry, index) => (
						<CommentarySourceBlock
							key={entry.source.id}
							entry={entry}
							bookUsfm={bookUsfm}
							chapterId={chapterId}
							reference={reference}
							expanded={index === 0}
						/>
					))}
				</div>
			) : locale.prefix ? null : (
				<StatusMessage
					variant="notice"
					title="Commentary is temporarily unavailable"
					message="The commentary notes for this chapter could not be loaded. Please try again shortly."
				/>
			)}

			<ExternalStudyLinks links={externalLinks} reference={reference} />

			<RelatedQuestions
				heading={
					locale.prefix ? articleCopy(locale.code).hubs.answers : `Questions about ${reference}`
				}
				answers={chapterAnswers}
				locale={locale}
			/>

			{!brief && !locale.prefix && relatedTopics.length ? (
				<section className="chapter-topics">
					<h2>{t.relatedTopics}</h2>
					<ul className="topic-links">
						{relatedTopics.map((topic) => (
							<li key={topic.slug}>
								<a href={topicPath(topic.slug)}>Bible verses about {topic.title.toLowerCase()}</a>
							</li>
						))}
					</ul>
				</section>
			) : null}

			{relatedStudies.length ? (
				<section>
					<h2>{t.nav.continueStudy}</h2>
					<ul>
						{relatedStudies.map(({ href, label }) => (
							<li key={href}>
								<a href={href}>{label}</a>
							</li>
						))}
					</ul>
				</section>
			) : null}

			{previousStudy || nextStudy ? (
				<nav className="pager" aria-label={t.nav.pager}>
					{previousStudy ? <a href={previousStudy.href}>{previousStudy.label}</a> : <span />}
					{nextStudy ? <a href={nextStudy.href}>{nextStudy.label}</a> : <span />}
				</nav>
			) : null}

			<aside className="topic-provenance" aria-label={t.nav.aboutStudy}>
				{reviewed ? (
					<p className="muted">
						{locale.code === 'en' ? (
							<>
								Summary, outline and questions by <a href="/about#who-runs-this">BibleHearth</a>,{' '}
								{reviewed}.
							</>
						) : (
							t.reviewedBy(reviewed)
						)}
						{commentaries.length ? ' Grounded in the commentaries above; wording is our own.' : ''}
					</p>
				) : null}
				{brief && locale.code === 'en' ? (
					<p className="muted">
						<a href="/about#editorial-process">How these studies are prepared</a>
						{' · '}
						<a href="/about#corrections">Report a correction</a>
					</p>
				) : null}
				{commentaries.length ? (
					<p className="muted">
						Commentary text belongs to the authors named beside it. Tyndale Open Study Notes are
						used under CC BY-SA 4.0; Matthew Henry and Jamieson-Fausset-Brown are public domain. See{' '}
						<a href="/attributions">attributions</a> for the full list.
					</p>
				) : null}
			</aside>
		</PageLayout>
	);
}
