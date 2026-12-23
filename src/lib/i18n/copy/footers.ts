import type { LocalizedStudyLanguage } from '../navigation';
import { footer as de } from './de';
import { footer as es } from './es';
import { footer as fr } from './fr';
import { footer as id } from './id';
import { footer as it } from './it';
import { footer as pl } from './pl';
import { footer as pt } from './pt';
import { footer as ro } from './ro';
import { footer as ru } from './ru';
import type { FooterCopy } from './types';

const FOOTERS: Readonly<Record<LocalizedStudyLanguage, FooterCopy>> = {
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

/** Regional readers (`es-ES`, `pt-PT`) share their language's footer. */
export function footerCopy(lang: string): FooterCopy | undefined {
	return (FOOTERS as Record<string, FooterCopy>)[lang.toLowerCase().split('-')[0] ?? ''];
}
