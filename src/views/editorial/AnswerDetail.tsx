import type { ReactElement } from 'react';
import { Fragment } from 'react';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import Figure from '../../components/Figure';
import Passage from '../../components/Passage';
import CopyrightNotice from '../../components/CopyrightNotice';
import StatusMessage from '../../components/StatusMessage';
import { answerFaqHeading, answerPath, topicPath } from '../../lib/paths';
import { absoluteUrl } from '../../lib/urls';
import { articleCopy } from '../../lib/i18n/copy/articles';
import { hubPath } from '../../lib/i18n/navigation';
import { strings } from '../../lib/i18n/strings';
import { breadcrumbJsonLd, articleJsonLd, faqJsonLd, itemListJsonLd } from '../../lib/seo';
import { articleShareFields } from '../../lib/images/og';
import type { EditorialFigure } from '../../lib/images/types';
import type { loadAnswerDetail } from '../../loaders/editorial/AnswerDetail';

export function AnswerDetail(data: Awaited<ReturnType<typeof loadAnswerDetail>>): ReactElement {
	const {
		site,
		locale,
		alternates,
		answer,
		anchor,
		views,
		version,
		versionAbbreviation,
		citations,
		passages,
		degraded,
		anchorReference,
		anchorVerses,
		canonicalPath,
		title,
		headline,
		description,
		citedRefs,
		relatedTopics,
		otherAnswers,
		reviewed,
		share,
		bodyHtml,
	} = data;
	const context = { site: new URL(site) };
	const copy = articleCopy(locale.code);
	const t = strings(locale);
	const home = hubPath(locale.code);
	const hub = hubPath(locale.code, '/answers');
	const chapter = citations[anchor.chapter]!;
	return (
		<PageLayout
			title={title}
			description={description}
			canonicalPath={canonicalPath}
			activeNav="answers"
			markdown
			lang={locale.htmlLang}
			dir={locale.dir}
			alternates={alternates}
			image={share?.image}
			imageWidth={share?.imageWidth}
			imageHeight={share?.imageHeight}
			imageAlt={share?.imageAlt}
			ogType="article"
			publishedTime={answer.data.publishedAt}
			modifiedTime={answer.data.reviewedAt}
			jsonLd={[
				breadcrumbJsonLd(context.site, [
					{ name: 'BibleHearth', path: home },
					{ name: t.nav.answers, path: hub },
					{ name: answer.data.label, path: canonicalPath },
				]),
				articleJsonLd({
					site: context.site,
					path: canonicalPath,
					headline,
					description,
					inLanguage: locale.htmlLang,
					datePublished: answer.data.publishedAt,
					dateModified: answer.data.reviewedAt,
					about: answer.data.entity,
					...articleShareFields(share),
				}),
				itemListJsonLd({
					name: copy.answer.readingsOf(anchorReference),
					items: views.map((view) => ({
						name: view.name,
						url: `${absoluteUrl(context.site, canonicalPath)}#${view.id}`,
					})),
				}),
				...(answer.data.faqs.length ? [faqJsonLd(answer.data.faqs)] : []),
			]}
		>
			<Breadcrumbs
				label={t.nav.breadcrumb}
				items={[
					{ label: t.home, href: home },
					{ label: t.nav.answers, href: hub },
					{ label: answer.data.label },
				]}
			/>

			<h1>{headline}</h1>

			{/* Answer-first: this is the chunk a snippet or retrieval model lifts whole. */}
			<p className="lede">{answer.data.shortAnswer}</p>

			{answer.data.figure ? <Figure figure={answer.data.figure as EditorialFigure} /> : null}

			{degraded ? (
				<StatusMessage
					variant="notice"
					title={copy.scriptureUnavailable}
					message={copy.answer.unavailable}
				/>
			) : null}

			<section className="answer-passage">
				<h2>{copy.answer.passage(anchorReference)}</h2>
				{passages.get(anchor.passage) ? (
					<Passage html={passages.get(anchor.passage)!.content} />
				) : null}
				<p className="muted">
					<a href={chapter.href}>{copy.answer.readIn(chapter.label, versionAbbreviation)}</a>
				</p>
				<p className="muted">
					{copy.answer.verses}{' '}
					{anchorVerses.map((usfm, i) => (
						<Fragment key={usfm}>
							{i > 0 ? ' · ' : ''}
							<a href={citations[usfm]!.href}>{citations[usfm]!.label}</a>
						</Fragment>
					))}
				</p>
			</section>

			<section className="answer-notes">
				<div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
			</section>

			<h2 id="views">{copy.answer.readings(views.length)}</h2>

			<div className="table-wrap">
				<table className="comparison-table">
					<thead>
						<tr>
							{copy.answer.columns.map((column) => (
								<th scope="col" key={column}>
									{column}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{views.map((view) => (
							<tr key={view.id}>
								<td>
									<a href={`#${view.id}`}>{view.name}</a>
								</td>
								<td>{view.claim}</td>
								<td>{view.verses.map((v) => citations[v.usfm]!.label).join(', ')}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{views.map((view) => (
				<section className="answer-view" id={view.id} key={view.id}>
					<h3>{view.name}</h3>
					<p className="answer-claim">{view.claim}</p>

					{view.verses.map((verse) => {
						const passage = passages.get(verse.usfm);
						return (
							<article className="verse-card" key={verse.usfm}>
								<h4>
									<a href={citations[verse.usfm]!.href}>{citations[verse.usfm]!.label}</a>
								</h4>
								{passage ? <Passage html={passage.content} /> : null}
								<p className="gloss">{verse.gloss}</p>
							</article>
						);
					})}

					<h4 className="answer-label">{copy.answer.support}</h4>
					<p>{view.support}</p>

					<h4 className="answer-label">{copy.answer.objection}</h4>
					<p>{view.objection}</p>

					{view.held ? (
						<p className="muted answer-held">
							{copy.answer.held} {view.held}
						</p>
					) : null}
				</section>
			))}

			{answer.data.bottomLine ? (
				<section className="answer-bottom-line">
					<h2>{copy.answer.bottomLine}</h2>
					<p>{answer.data.bottomLine}</p>
				</section>
			) : null}

			{answer.data.caution.length ? (
				<section className="topic-misuse">
					<h2>{copy.answer.limitsOf(anchorReference)}</h2>
					{answer.data.caution.map((paragraph, index) => (
						<p key={`${index}:${paragraph}`}>{paragraph}</p>
					))}
				</section>
			) : null}

			{answer.data.faqs.length ? (
				<section className="topic-faq">
					<h2>
						{locale.prefix
							? copy.faqs(answer.data.faqSubject ?? answer.data.label)
							: answerFaqHeading(answer.data)}
					</h2>
					{answer.data.faqs.map((faq) => (
						<div className="faq-item" key={faq.q}>
							<h3>{faq.q}</h3>
							<p>{faq.a}</p>
						</div>
					))}
				</section>
			) : null}

			<section className="answer-elsewhere">
				<h2>{copy.answer.cited}</h2>
				<ul className="topic-links">
					{citedRefs.map((usfm) => (
						<li key={usfm}>
							<a href={citations[usfm]!.href}>{citations[usfm]!.label}</a>
						</li>
					))}
				</ul>
			</section>

			{relatedTopics.length || otherAnswers.length ? (
				<section>
					<h2>{copy.answer.keepReading}</h2>
					<div className="version-grid">
						{otherAnswers.map((item) => (
							<a className="tile" href={answerPath(item.id, locale)} key={item.id}>
								<span className="tile-kicker">{copy.answer.kicker}</span>
								{item.data.question}
							</a>
						))}
						{relatedTopics.map((item) => (
							<a className="tile" href={topicPath(item.id, locale)} key={item.id}>
								<span className="tile-kicker">{copy.topicKicker}</span>
								{copy.versesAbout(item.data.subject ?? item.data.title.toLowerCase())}
							</a>
						))}
					</div>
				</section>
			) : null}

			<aside className="topic-provenance">
				{locale.prefix ? (
					<p className="muted">
						{copy.provenance(reviewed)} {copy.answer.approach}
					</p>
				) : (
					<p className="muted">
						Updated {reviewed}. Published by <a href="/about#who-runs-this">BibleHearth</a>.{' '}
						{copy.answer.approach}{' '}
						<a href="/about#editorial-process">How our studies are prepared</a>.
					</p>
				)}
				{version ? <CopyrightNotice lang={locale.code} version={version} /> : null}
			</aside>
		</PageLayout>
	);
}
