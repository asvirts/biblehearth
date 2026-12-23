import type { BibleVersion } from '@youversion/platform-core';
import { editionForSlug, editionStyle } from '../../lib/bible/editions';
import { versionPath } from '../../lib/urls';
import { READER_CACHE_CONTROL, setPageHeaders } from '../../lib/http';
import { HUB_COPY } from '../../lib/i18n/copy/hubs';
import { hasLocalizedHubs } from '../../lib/i18n/navigation';
import { displayAbbreviation, listVersions, versionSlug } from '../../lib/youversion/api';
import type { PageContext } from '../../lib/page/types';

/** Loads the Versions view once on the server. */
export async function loadVersions(context: PageContext) {
	const { locale } = context.locals;
	let versions: BibleVersion[] = [];

	try {
		versions = await listVersions(locale);
	} catch {
		// A missing catalog is temporary, even if the upstream returned a 404.
	}

	const status = versions.length ? 200 : 503;
	context.response.status = status;
	setPageHeaders(context.response, status, READER_CACHE_CONTROL);

	const listed = versions.map((version) => {
		const slug = versionSlug(version, versions);
		const edition = locale.prefix ? null : editionForSlug(slug);
		return {
			slug,
			path: versionPath(slug, locale),
			abbr: displayAbbreviation(version),
			name: edition?.name ?? version.localized_title ?? version.title,
			style: edition ? editionStyle(edition) : null,
			grade: edition?.readingGrade ?? null,
			bestFor: edition?.bestFor ?? null,
		};
	});

	const hubs = hasLocalizedHubs(locale.code) ? HUB_COPY[locale.code] : null;

	return {
		status,
		locale,
		copy: hubs && {
			title: hubs['/versions'][0],
			description: hubs['/versions'][1],
			unavailable: hubs.versionsUnavailable,
		},
		listed,
		site: context.site.href,
	};
}
