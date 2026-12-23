import { hebrewToSeptuagint, septuagintToHebrew } from './psalms';

/**
 * Versions whose own `PSA` chapters carry Greek (Septuagint) numbers.
 *
 * USFM ids are meant to count the Psalms in Hebrew, and every other version this
 * site carries does. The four Russian ones do not: version 143's `PSA.90` is
 * «Живущий под кровом Всевышнего», which everything else here calls `PSA.91`.
 * Read without this, `/ru/псалом/90` fetched `PSA.91` and showed the Sabbath
 * psalm to a reader who asked for the protection one.
 *
 * Keyed by version, not by locale, because it is a fact about the text. Romanian
 * and Serbian readers use Greek numbers too, and their versions on this key are
 * Hebrew-numbered. To check a new one, count the verses in its `PSA.117`: 2 is
 * Hebrew numbering, 29 is Greek.
 */
const SEPTUAGINT_VERSIONS: ReadonlySet<number> = new Set([143, 385, 840, 853]);

/**
 * The two Hebrew psalms the Greek splits, with where its first half ends.
 *
 * Hebrew 116 is Greek 114 (9 verses) and then 115; Hebrew 147 is Greek 146
 * (11 verses) and then 147.
 */
const SPLIT: Readonly<Record<number, { parts: readonly [number, number]; firstEnds: number }>> = {
	116: { parts: [114, 115], firstEnds: 9 },
	147: { parts: [146, 147], firstEnds: 11 },
};

export function hasSeptuagintPsalms(versionId: number): boolean {
	return SEPTUAGINT_VERSIONS.has(versionId);
}

/**
 * One of this site's references as the references the upstream wants.
 *
 * The rest of the app counts psalms in Hebrew, so this is the only place a
 * Greek-numbered version's own numbers appear. Verse numbers are left as the
 * version prints them. More than one reference comes back only for the two psalms
 * the Greek splits.
 */
export function upstreamReferences(versionId: number, usfm: string): string[] {
	const [book, chapter, range] = usfm.split('.');
	if (book !== 'PSA' || !chapter || !hasSeptuagintPsalms(versionId)) {
		return [usfm];
	}

	const hebrew = Number(chapter);
	const split = SPLIT[hebrew];
	if (!split) {
		const number = hebrewToSeptuagint(hebrew);
		return number === null ? [usfm] : [['PSA', number, range].filter(Boolean).join('.')];
	}

	const [first, second] = split.parts;
	if (!range) {
		return [`PSA.${first}`, `PSA.${second}`];
	}
	const [from = 0, to = from] = range.split('-').map(Number);
	const refs: string[] = [];
	const push = (psalm: number, start: number, end: number) =>
		refs.push(`PSA.${psalm}.${start === end ? start : `${start}-${end}`}`);
	if (from <= split.firstEnds) {
		push(first, from, Math.min(to, split.firstEnds));
	}
	if (to > split.firstEnds) {
		push(second, Math.max(from, split.firstEnds + 1) - split.firstEnds, to - split.firstEnds);
	}
	return refs;
}

type Chapter = { id: string; title: string; verses: readonly string[] };

/**
 * A version's psalm list, renumbered to the Hebrew chapters the app asks for.
 *
 * Hebrew 10 and 115 are absent from the result because the Greek prints them
 * inside 9 and 113. The split psalms come back as one chapter whose verses run on.
 */
export function hebrewPsalmChapters<T extends Chapter>(
	versionId: number,
	chapters: readonly T[],
): readonly T[] {
	if (!hasSeptuagintPsalms(versionId)) {
		return chapters;
	}

	const merged = new Map<string, T>();
	for (const chapter of chapters) {
		const hebrew = septuagintToHebrew(Number(chapter.id));
		if (hebrew === null) {
			// An introduction, or a number outside the Psalter.
			merged.set(chapter.id, chapter);
			continue;
		}
		const id = String(hebrew);
		const existing = merged.get(id);
		const offset = SPLIT[hebrew]?.firstEnds ?? 0;
		merged.set(
			id,
			existing
				? {
						...existing,
						verses: [...existing.verses, ...chapter.verses.map((verse) => String(Number(verse) + offset))],
					}
				: { ...chapter, id },
		);
	}
	return [...merged.values()];
}
