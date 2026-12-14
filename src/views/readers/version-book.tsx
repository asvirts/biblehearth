import { hasLocalizedHubs, hubPath } from '../../lib/i18n/navigation';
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
			title={ok ? `${bookTitle} (${versionLabel}) · BibleHearth` : `${t.errors.book} · BibleHearth`}
			description={
				ok
					? hasLocalizedHubs(locale.code)
						? `${bookTitle} (${versionLabel}). ${t.reader.selectChapter}`
						: `Read ${bookTitle} in the ${version?.localized_title || version?.title} by chapter.`
					: t.errors.retry
			}
			lang={locale.htmlLang}
			dir={locale.dir}
			canonicalPath={ok ? canonicalPath : undefined}
			jsonLd={
				ok && version && book
					? breadcrumbJsonLd(site, [
							{ name: 'BibleHearth', path: hubPath(locale.code) },
							{ name: displayAbbreviation(version), path: versionHref },
							{ name: book.title, path: canonicalPath },
						])
					: undefined
			}
		>
			{!ok || !version || !book ? (
				<StatusMessage lang={locale.code} title={t.errors.book} message={t.errors.retry} />
			) : (
				<>
					<Breadcrumbs
						label={t.nav.breadcrumb}
						items={[
							{ label: t.home, href: hubPath(locale.code) },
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
					<CopyrightNotice lang={locale.code} version={version} />
				</>
			)}
		</PageLayout>
	);
}
