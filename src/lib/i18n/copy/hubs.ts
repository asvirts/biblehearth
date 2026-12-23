import type { LocalizedStudyLanguage } from '../navigation';
import { hubs as de } from './de';
import { hubs as es } from './es';
import { hubs as fr } from './fr';
import { hubs as id } from './id';
import { hubs as it } from './it';
import { hubs as pl } from './pl';
import { hubs as pt } from './pt';
import { hubs as ro } from './ro';
import { hubs as ru } from './ru';
import type { HubCopy } from './types';

/** Read by loaders, which send the one language a page needs to the browser. */
export const HUB_COPY: Readonly<Record<LocalizedStudyLanguage, HubCopy>> = {
	pt,
	es,
	fr,
	ru,
	ro,
	id,
	it,
	de,
	pl,
};
