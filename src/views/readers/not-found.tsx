import { strings } from '../../lib/i18n/strings';
import PageLayout from '../../components/PageLayout';
import StatusMessage from '../../components/StatusMessage';
import { DEFAULT_LOCALE } from '../../lib/i18n/locales';
import type { loadNotFound } from '../../loaders/readers/not-found';

type Model = Awaited<ReturnType<typeof loadNotFound>>;

export function renderNotFound(model: Model) {
	const locale = model?.locale ?? DEFAULT_LOCALE;
	const { errors } = strings(locale);
	return (
		<PageLayout
			title={`${errors.notFound} · BibleHearth`}
			description={errors.missingReference}
			lang={locale.htmlLang}
			dir={locale.dir}
			noindex
		>
			<StatusMessage lang={locale.code} title={errors.notFound} message={errors.missingReference} />
		</PageLayout>
	);
}
