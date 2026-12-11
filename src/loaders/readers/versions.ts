import type { BibleVersion } from '@youversion/platform-core';
import { editionForSlug, editionStyle } from '../../lib/bible/editions';
import { versionPath } from '../../lib/urls';
import { READER_CACHE_CONTROL, setPageHeaders } from '../../lib/http';
import {
	displayAbbreviation,
	errorStatus,
	listVersions,
	versionSlug,
} from '../../lib/youversion/api';
import type { PageContext } from '../../lib/page/types';

/** Loads the Versions view once on the server. */
export async function loadVersions(context: PageContext) {
	let versions: BibleVersion[] = [];
	let status = 200;
	let errorTitle = '';
	let errorMessage = '';

	try {
		versions = await listVersions();
	} catch (error) {
		status = errorStatus(error);
		errorTitle = 'Versions are unavailable';
		errorMessage = 'The Bible catalog could not be loaded right now.';
	}

	context.response.status = status;
	setPageHeaders(context.response, status, READER_CACHE_CONTROL);

	const listed = versions.map((version) => {
		const slug = versionSlug(version, versions);
		const edition = editionForSlug(slug);
		return {
			slug,
			path: versionPath(slug),
			abbr: displayAbbreviation(version),
			name: edition?.name ?? version.localized_title ?? version.title,
			style: edition ? editionStyle(edition) : null,
			grade: edition?.readingGrade ?? null,
			bestFor: edition?.bestFor ?? null,
		};
	});

	return {
		status,
		errorTitle,
		errorMessage,
		listed,
		site: context.site.href,
	};
}
