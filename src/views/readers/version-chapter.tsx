import { hubPath } from '../../lib/i18n/navigation';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import CopyrightNotice from '../../components/CopyrightNotice';
import Passage from '../../components/Passage';
import ReaderToolbar from '../../components/ReaderToolbar';
import RelatedQuestions from '../../components/RelatedQuestions';
import StatusMessage from '../../components/StatusMessage';
import { topicPath } from '../../lib/paths';
import { strings } from '../../lib/i18n/strings';
import { breadcrumbJsonLd, creativeWorkJsonLd } from '../../lib/seo';
import { displayAbbreviation } from '../../lib/bible/version-display';
import type { loadVersionChapter } from '../../loaders/readers/version-chapter';

type Model = Awaited<ReturnType<typeof loadVersionChapter>>;

export function renderVersionChapter(model: Model) {
	const {
		locale,
		chapterId,
		version,
		versionHref,
		bookHref,
		canonicalPath,
		studyHref,
		currentBookSlug,
		index,
		book,
		catalog,
		passage,
		previousHref,
		nextHref,
		status,
		chapterTopics,
		chapterAnswers,
		chapterBrief,
		reference,
		displayNumber,
		heading,
		title,
		description,
	} = model;
	const site = new URL(model.site);
	const t = strings(locale);
	const ok =
		status === 200 && Boolean(version) && Boolean(book) && Boolean(index) && Boolean(passage);

	return (
		<PageLayout
			title={ok ? title : t.errors.chapter}
			description={ok ? description : t.errors.retry}
			lang={locale.htmlLang}
			dir={locale.dir}
			canonicalPath={ok ? canonicalPath : undefined}
			prev={ok ? (previousHref ?? undefined) : undefined}
			next={ok ? (nextHref ?? undefined) : undefined}
			jsonLd={
				ok && version && book
					? [
							breadcrumbJsonLd(site, [
								{ name: 'BibleHearth', path: hubPath(locale.code) },
								{ name: displayAbbreviation(version), path: versionHref },
								{ name: book.title, path: bookHref },
								{ name: `${t.toolbar.chapter} ${displayNumber}`, path: canonicalPath },
							]),
							creativeWorkJsonLd({
								name: heading,
								description,
								inLanguage: locale.htmlLang,
								copyrightNotice: version.copyright,
							}),
						]
					: undefined
			}
		>
			{!ok || !version || !book || !index || !passage ? (
				<StatusMessage lang={locale.code} title={t.errors.chapter} message={t.errors.retry} />
			) : (
				<>
					<Breadcrumbs
						label={t.nav.breadcrumb}
						items={[
							{ label: t.home, href: hubPath(locale.code) },
							{ label: displayAbbreviation(version), href: versionHref },
							{ label: book.title, href: bookHref },
							{ label: displayNumber },
						]}
					/>
					<h1>{heading}</h1>
					<ReaderToolbar
						catalog={catalog}
						version={version}
						index={index}
						bookId={book.id}
						chapterId={chapterId}
						locale={locale}
						currentBookSlug={currentBookSlug}
					/>
					<Passage html={passage.content} />
					{previousHref || nextHref ? (
						<nav className="pager" aria-label={t.nav.pager}>
							{previousHref ? <a href={previousHref}>{t.reader.previousChapter}</a> : <span />}
							{nextHref ? <a href={nextHref}>{t.reader.nextChapter}</a> : <span />}
						</nav>
					) : null}
					{!locale.prefix || chapterBrief ? (
						<section className="study-cta panel">
							<h2>{t.reader.understand(reference)}</h2>
							<p>
								{chapterBrief
									? `${chapterBrief.data.title.replace(/([^?!.])$/, '$1.')} ${
											locale.prefix
												? t.reader.studyBlurbBriefOnly
												: t.reader.studyBlurbWithCommentary
										}`
									: `Walk through ${reference} verse by verse, then read what three commentaries say about the chapter. The explanations are written for new readers.`}
							</p>
							<a className="cta" href={studyHref}>
								{chapterBrief ? t.reader.readStudy(reference) : t.reader.readCommentary(reference)}
							</a>
						</section>
					) : null}
					{!locale.prefix ? (
						<RelatedQuestions heading="Questions about this chapter" answers={chapterAnswers} />
					) : null}
					{!locale.prefix && chapterTopics.length ? (
						<section className="chapter-topics">
							<h2>Topics in this chapter</h2>
							<ul className="topic-links">
								{chapterTopics.map((topic) => (
									<li key={topic.slug}>
										<a href={topicPath(topic.slug)}>
											Bible verses about {topic.title.toLowerCase()}
										</a>
									</li>
								))}
							</ul>
						</section>
					) : null}
					<CopyrightNotice lang={locale.code} version={version} />
				</>
			)}
		</PageLayout>
	);
}
