/** Browser-safe URL and reference helpers; no content I/O, credentials, or 57-locale book tables. */
import { bookSlugFromUsfm } from './bible/usfm';

export { answerPath, answerRefs } from './answers/paths';
export { topicPath, topicSubject, topicVerses, topicVerseCount } from './topics/paths';

export const STUDY_HUB_PATH = '/study';

export function englishBookStudyPath(bookUsfm: string): string {
	return `/${bookSlugFromUsfm(bookUsfm)}`;
}

export function englishChapterStudyPath(bookUsfm: string, chapter: string | number): string {
	return `/${bookSlugFromUsfm(bookUsfm)}/${chapter}`;
}

export function answerFaqHeading(data: { label: string; faqSubject?: string }): string {
	if (data.faqSubject) {
		return `Common questions about ${data.faqSubject}`;
	}
	const trimmed = data.label.trim();
	if (/^the\s+/i.test(trimmed)) {
		return `Common questions about ${trimmed.slice(0, 1).toLowerCase()}${trimmed.slice(1)}`;
	}
	return `Common questions about ${trimmed.toLowerCase()}`;
}
