import { hasLocalizedHubs, hubPath } from '../../lib/i18n/navigation';
import type { BibleVersion } from '@youversion/platform-core';
import { editionForSlug } from '../../lib/bible/editions';
import { encodedPath, versionPath } from '../../lib/bible/urls';
import { READER_CACHE_CONTROL, setPageHeaders } from '../../lib/http';
import { strings } from '../../lib/i18n/strings';
import {
	displayAbbreviation,
	errorStatus,
	getBibleIndex,
	type IndexedBible,
	resolveVersion,
} from '../../lib/youversion/api';
import type { PageContext } from '../../lib/page/types';
import { isRouteControl } from '../../lib/page/navigation';
import { projectBookList } from './index-projection';

/** Loads the Version view once on the server. */
export async function loadVersion(context: PageContext) {
	const requestedSlug = context.params.version;
	const locale = context.locals.locale;

	if (!requestedSlug) {
		return context.notFound();
	}

	let version: BibleVersion | null = null;
	let slug = requestedSlug;
	let index: IndexedBible | null = null;
	let status = 200;

	try {
		const resolved = await resolveVersion(requestedSlug, locale);
		if (!resolved) {
			return context.notFound();
		}

		if (resolved.slug !== requestedSlug) {
			return context.redirect(encodedPath(versionPath(resolved.slug, locale)), 301);
		}

		version = resolved.version;
		slug = resolved.slug;
		index = await getBibleIndex(resolved.version.id);
	} catch (error) {
		if (isRouteControl(error)) throw error;
		status = errorStatus(error);
		if (status === 404) {
			return context.notFound();
		}
	}

	context.response.status = status;
	setPageHeaders(context.response, status, READER_CACHE_CONTROL);

	const edition = locale.prefix ? null : editionForSlug(slug);
	const t = strings(locale);

	const abbreviation = edition?.abbr ?? (version ? displayAbbreviation(version) : '');
	const title = version
		? `${edition?.name ?? (version.localized_title || version.title)} (${abbreviation})`
		: 'Bible version';

	// Keep edition guide titles within 65 characters so long names (NASB 1995, NIrV) never clip.
	let pageTitle: string;
	if (edition) {
		const full = `${title} | How It Reads and Who It’s For`;
		const compact = `${abbreviation} Bible Guide | How It Reads & Who It’s For`;
		pageTitle = full.length <= 65 ? full : compact;
	} else {
		pageTitle = `${title} · BibleHearth`;
	}

	const canonicalPath = versionPath(slug, locale);
	const breadcrumbs = [
		{ name: 'BibleHearth', path: hubPath(locale.code) },
		...(!locale.prefix || hasLocalizedHubs(locale.code)
			? [{ name: t.nav.versions, path: hubPath(locale.code, '/versions') }]
			: []),
		{
			name: version ? displayAbbreviation(version) : abbreviation,
			path: canonicalPath,
		},
	];

	return {
		locale,
		version,
		slug,
		canonicalPath,
		index: index ? projectBookList(index, slug, locale) : null,
		status,
		edition,
		abbreviation,
		title,
		pageTitle,
		breadcrumbs,
		site: context.site.href,
	};
}
