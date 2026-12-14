import type { ReactElement } from 'react';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import Figure from '../../components/Figure';
import {
	STUDY_HUB_PATH,
	englishBookStudyPath as bookStudyPath,
	englishChapterStudyPath as chapterStudyPath,
} from '../../lib/paths';
import { bookNameFromUsfm } from '../../lib/bible/usfm';
import { OLD_TESTAMENT_BOOKS, NEW_TESTAMENT_BOOKS, chapterCount } from '../../lib/bible/chapters';
import { absoluteUrl } from '../../lib/urls';
import { breadcrumbJsonLd, collectionPageJsonLd, itemListJsonLd } from '../../lib/seo';
import { COMMENTARY_SOURCES } from '../../lib/commentary/sources';
import type { loadStudy } from '../../loaders/editorial/Study';

export function Study(data: Awaited<ReturnType<typeof loadStudy>>): ReactElement {
	const {
		site,
		briefs,
		translations,
		verseExplanations,
		title,
		description,
		writtenSentence,
		books,
		figure,
		share,
	} = data;
	const context = { site: new URL(site) };
	return (
		<PageLayout
			title={title}
			description={description}
			canonicalPath={STUDY_HUB_PATH}
			activeNav="study"
			image={share?.image}
			imageWidth={share?.imageWidth}
			imageHeight={share?.imageHeight}
			imageAlt={share?.imageAlt}
			jsonLd={[
				breadcrumbJsonLd(context.site, [
					{ name: 'BibleHearth', path: '/' },
					{ name: 'Bible study', path: STUDY_HUB_PATH },
				]),
				collectionPageJsonLd({
					site: context.site,
					path: STUDY_HUB_PATH,
					name: 'Bible Commentary and Chapter Studies',
					description,
				}),
				...(briefs.length
					? [
							itemListJsonLd({
								name: 'Original Bible chapter studies',
								items: briefs.map((brief) => {
									const [book = '', chapter = '1'] = brief.usfm.split('.');
									return {
										name: brief.title,
										url: absoluteUrl(context.site, chapterStudyPath(book, chapter)),
									};
								}),
							}),
						]
					: []),
				...(verseExplanations.length
					? [
							itemListJsonLd({
								name: 'Verse meanings and context',
								items: verseExplanations.map((explanation) => ({
									name: explanation.title,
									url: absoluteUrl(context.site, explanation.href),
								})),
							}),
						]
					: []),
				itemListJsonLd({
					name: 'Bible commentary by book',
					items: [...OLD_TESTAMENT_BOOKS, ...NEW_TESTAMENT_BOOKS].map((id) => ({
						name: bookNameFromUsfm(id),
						url: absoluteUrl(context.site, bookStudyPath(id)),
					})),
				}),
			]}
		>
			<Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Bible study' }]} />

			<h1>Bible Commentary and Chapter Studies</h1>

			<p className="lede">
				Every chapter of the Bible is here, with notes from three free commentaries and no account
				or paywall. {writtenSentence} If you are new to the Bible, begin with the Tyndale notes;
				they use clear, modern English.
			</p>

			{figure ? <Figure figure={figure} /> : null}

			{briefs.length ? (
				<section>
					<h2>Chapters written up in full</h2>
					<p className="muted">
						These chapters include an original summary, an outline, a glossary, and answers to
						common questions.
					</p>
					<ul className="topic-links">
						{briefs.map((brief) => {
							const [book, chapter] = brief.usfm.split('.');
							return (
								<li key={brief.id}>
									<a href={chapterStudyPath(book ?? '', chapter ?? '1')}>{brief.title}</a>
								</li>
							);
						})}
					</ul>
				</section>
			) : null}

			{translations.length ? (
				<section>
					<h2>Chapter studies in other languages</h2>
					{translations.map(({ lang, name, path, items }) => (
						<div key={lang} lang={lang}>
							<h3>
								<a href={path} hrefLang={lang}>
									{name}
								</a>
							</h3>
							<ul className="topic-links">
								{items.map(({ href, label }) => (
									<li key={href}>
										<a href={href} hrefLang={lang}>
											{label}
										</a>
									</li>
								))}
							</ul>
						</div>
					))}
				</section>
			) : null}

			{verseExplanations.length ? (
				<section>
					<h2>Verse meanings and context</h2>
					<p className="muted">
						Original explanations of individual verses, with their setting, common questions, and
						translation differences explained.
					</p>
					<div className="version-grid">
						{verseExplanations.map((explanation) => (
							<article className="tile" key={explanation.href}>
								<h3 className="tile-heading">
									<a href={explanation.href}>{explanation.title}</a>
								</h3>
								<p className="muted">{explanation.summary}</p>
							</article>
						))}
					</div>
				</section>
			) : null}

			{books.map((group) => (
				<section key={group.heading}>
					<h2>{group.heading}</h2>
					<div className="book-grid">
						{group.ids.map((id) => (
							<a className="tile" href={bookStudyPath(id)} key={id}>
								{bookNameFromUsfm(id)}
								<span className="tile-kicker">
									{chapterCount(id)} {chapterCount(id) === 1 ? 'chapter' : 'chapters'}
								</span>
							</a>
						))}
					</div>
				</section>
			))}

			<section>
				<h2>The commentaries on these pages</h2>
				<p className="muted">
					Listed in the order they appear on a chapter page, which is plainest first.
				</p>
				{COMMENTARY_SOURCES.map((source) => (
					<div className="theme-item" key={source.id}>
						<h3>{source.name}</h3>
						<p className="source-byline">
							{source.byline} · {source.license.name}
						</p>
						<p>{source.about}</p>
						{source.readingNote ? <p className="muted">{source.readingNote}</p> : null}
					</div>
				))}
				<p className="muted">
					Full license and attribution details are on the{' '}
					<a href="/attributions">attributions page</a>.
				</p>
			</section>
		</PageLayout>
	);
}
