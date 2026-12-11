import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import ChapterGrid from '../../components/ChapterGrid';
import CopyrightNotice from '../../components/CopyrightNotice';
import StatusMessage from '../../components/StatusMessage';
import { strings } from '../../lib/i18n/strings';
import { breadcrumbJsonLd } from '../../lib/seo';
import { displayAbbreviation } from '../../lib/bible/version-display';
import type { loadVersionBook } from '../../loaders/readers/version-book';

type Model = Awaited<ReturnType<typeof loadVersionBook>>;

export function renderVersionBook(model: Model) {
	const {
		locale,
		version,
		slug,
		versionHref,
		canonicalPath,
		book,
		status,
		bookTitle,
		versionLabel,
	} = model;
	const site = new URL(model.site);
	const t = strings(locale);
	const ok = status === 200 && Boolean(version) && Boolean(book);

	return (
		<PageLayout
			title={ok ? `${bookTitle} (${versionLabel}) · BibleHearth` : 'Book unavailable · BibleHearth'}
			description={
				ok
					? `Read ${bookTitle} in the ${version?.localized_title || version?.title} by chapter.`
					: 'This Bible book could not be loaded.'
			}
			lang={locale.htmlLang}
			dir={locale.dir}
			canonicalPath={ok ? canonicalPath : undefined}
			jsonLd={
				ok && version && book
					? breadcrumbJsonLd(site, [
							{ name: 'BibleHearth', path: '/' },
							{ name: displayAbbreviation(version), path: versionHref },
							{ name: book.title, path: canonicalPath },
						])
					: undefined
			}
		>
			{!ok || !version || !book ? (
				<StatusMessage
					title="This book is unavailable"
					message="The requested book could not be loaded for this Bible version."
				/>
			) : (
				<>
					<Breadcrumbs
						label={t.nav.breadcrumb}
						items={[
							{ label: t.home, href: '/' },
							{ label: displayAbbreviation(version), href: versionHref },
							{ label: book.title },
						]}
					/>
					<h1>
						{book.full_title || book.title}
						<span className="muted"> ({displayAbbreviation(version)})</span>
					</h1>
					<p className="lede">{t.reader.selectChapter}</p>
					<ChapterGrid versionSlug={slug} book={book} locale={locale} />
					<CopyrightNotice version={version} />
				</>
			)}
		</PageLayout>
	);
}
