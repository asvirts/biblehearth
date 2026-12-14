import { hubPath } from '../../lib/i18n/navigation';
import PageLayout from '../../components/PageLayout';
import Breadcrumbs from '../../components/Breadcrumbs';
import CopyrightNotice from '../../components/CopyrightNotice';
import Passage from '../../components/Passage';
import StatusMessage from '../../components/StatusMessage';
import { strings } from '../../lib/i18n/strings';
import { displayAbbreviation } from '../../lib/bible/version-display';
import type { loadVersionVerse } from '../../loaders/readers/version-verse';

type Model = Awaited<ReturnType<typeof loadVersionVerse>>;

export function renderVersionVerse(model: Model) {
	const {
		requestedChapter,
		verseId,
		locale,
		version,
		versionHref,
		bookHref,
		chapterHref,
		canonicalPath,
		compareHref,
		book,
		passage,
		status,
		heading,
		title,
		description,
	} = model;
	const t = strings(locale);
	const ok = status === 200 && Boolean(version) && Boolean(book) && Boolean(passage);

	return (
		<PageLayout
			title={ok ? title : t.errors.verse}
			description={ok ? description : t.errors.retry}
			lang={locale.htmlLang}
			dir={locale.dir}
			canonicalPath={ok ? canonicalPath : undefined}
			noindex
		>
			{!ok || !version || !book || !passage ? (
				<StatusMessage lang={locale.code} title={t.errors.verse} message={t.errors.retry} />
			) : (
				<>
					<Breadcrumbs
						label={t.nav.breadcrumb}
						items={[
							{ label: t.home, href: hubPath(locale.code) },
							{ label: displayAbbreviation(version), href: versionHref },
							{ label: book.title, href: bookHref },
							{ label: requestedChapter, href: chapterHref },
							{ label: verseId },
						]}
					/>
					<h1>{heading}</h1>
					<p>
						<a href={chapterHref}>{t.reader.readFullChapter}</a>
						{!locale.prefix ? (
							<>
								{' · '}
								<a href={compareHref}>{t.reader.compareTranslations}</a>
							</>
						) : null}
					</p>
					<Passage html={passage.content} />
					<CopyrightNotice lang={locale.code} version={version} />
				</>
			)}
		</PageLayout>
	);
}
