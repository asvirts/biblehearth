import type { HubPath } from '../navigation';

/** Title and description of each hub, in the order the page prints them. */
export type HubCopy = Readonly<Record<HubPath, readonly [title: string, description: string]>> & {
	/** Headings on the language's home page. */
	chapters: string;
	start: string;
	versionsUnavailable: string;
};

export type FooterCopy = {
	aria: string;
	read: string;
	versions: string;
	votd: string;
	studies: string;
	languages: string;
	topics: string;
	allTopics: string;
	answers: string;
	allAnswers: string;
	site: string;
	about: string;
	contact: string;
	attributions: string;
	privacy: string;
	/** Scripture licensing, with the attributions link between its two halves. */
	licensing: readonly [before: string, link: string];
};
