import { strings as DE } from './copy/de';
import { strings as ES } from './copy/es';
import { strings as FR } from './copy/fr';
import { strings as ID } from './copy/id';
import { strings as IT } from './copy/it';
import { strings as PL } from './copy/pl';
import { strings as PT } from './copy/pt';
import { strings as RO } from './copy/ro';
import { strings as RU } from './copy/ru';
import { DEFAULT_LOCALE, type Locale } from './locales';

export type Strings = {
	home: string;
	studyHub: string;
	skipToContent: string;
	ogImageAlt: string;
	nav: {
		primary: string;
		languages: string;
		backHome: string;
		chooseVersion: string;
		continueStudy: string;
		aboutStudy: string;
		study: string;
		topics: string;
		answers: string;
		versions: string;
		breadcrumb: string;
		pager: string;
	};
	testaments: {
		old: string;
		new: string;
		deuterocanon: string;
	};
	toolbar: {
		version: string;
		book: string;
		chapter: string;
		go: string;
	};
	errors: {
		notFound: string;
		missingReference: string;
		version: string;
		book: string;
		chapter: string;
		verse: string;
		retry: string;
	};
	reader: {
		publisherInfo: (title: string) => string;
		chooseBook: string;
		selectChapter: string;
		previousChapter: string;
		nextChapter: string;
		readOnlineFree: string;
		readFullChapter: string;
		compareTranslations: string;
		understand: (reference: string) => string;
		readStudy: (reference: string) => string;
		readCommentary: (reference: string) => string;
		studyBlurbWithCommentary: string;
		studyBlurbBriefOnly: string;
	};
	onThisPage: string;
	jump: {
		fullText: string;
		outline: string;
		themes: string;
		glossary: string;
		keyVerses: string;
		caution: string;
		questions: string;
		commentary: string;
	};
	outline: (reference: string) => string;
	themes: (reference: string) => string;
	glossary: (reference: string) => string;
	keyVerses: (reference: string) => string;
	caution: (reference: string) => string;
	faqs: (reference: string) => string;
	relatedTopics: string;
	glossaryIntro: string;
	relatedTopicLink: (title: string) => string;
	/** Shown when a study is published for a book the default Bible lacks. */
	textMissing: string;
	markdown: {
		scriptureNote: string;
		source: string;
		reviewed: string;
		copyright: string;
	};
	commentaries: (reference: string) => string;
	readIn: (reference: string) => string;
	readInOther: (reference: string) => string;
	reviewedBy: (date: string) => string;
	book: {
		title: (book: string) => string;
		description: (book: string, chapters: number) => string;
		lede: (book: string, chapters: number, written: number) => string;
		chaptersIn: (book: string) => string;
		writtenNote: string;
		writtenIn: (book: string) => string;
		schemaName: (book: string) => string;
	};
	psalmNumbering: (hebrew: number) => string;
	psalmNumberingShared: (hebrew: number, septuagint: number) => string;
};

const EN: Strings = {
	home: 'Home',
	studyHub: 'Bible study',
	skipToContent: 'Skip to content',
	ogImageAlt: 'BibleHearth — read the Bible online, free',
	nav: {
		primary: 'Primary',
		languages: 'Languages',
		backHome: 'Back to BibleHearth',
		chooseVersion: 'Choose a Bible version',
		continueStudy: 'Keep studying',
		aboutStudy: 'About this study',
		study: 'Study',
		topics: 'Topics',
		answers: 'Answers',
		versions: 'Versions',
		breadcrumb: 'Breadcrumb',
		pager: 'Chapter navigation',
	},
	testaments: {
		old: 'Old Testament',
		new: 'New Testament',
		deuterocanon: 'Deuterocanon',
	},
	toolbar: {
		version: 'Version',
		book: 'Book',
		chapter: 'Chapter',
		go: 'Go',
	},
	errors: {
		notFound: 'Page not found',
		missingReference: 'This version, book, or chapter is not available. It may be unlicensed for this app, or the reference may be incorrect.',
		version: 'This version is unavailable',
		book: 'This book is unavailable',
		chapter: 'This chapter is unavailable',
		verse: 'This verse is unavailable',
		retry: 'We could not load this passage or translation. Please try again in a few minutes.',
	},
	reader: {
		publisherInfo: (title) => `${title} publisher information`,
		chooseBook: 'Choose a book to start reading.',
		selectChapter: 'Select a chapter to read.',
		previousChapter: 'Previous chapter',
		nextChapter: 'Next chapter',
		readOnlineFree: 'Read Online Free',
		readFullChapter: 'Read the full chapter',
		compareTranslations: 'Compare translations',
		understand: (r) => `Understand ${r}`,
		readStudy: (r) => `Read the ${r} study`,
		readCommentary: (r) => `Read the ${r} commentary`,
		studyBlurbWithCommentary:
			'Includes a plain-English outline, definitions for unfamiliar words, common questions, and notes from three commentaries.',
		studyBlurbBriefOnly:
			'Includes a plain-language outline, definitions for unfamiliar words, and answers to common questions.',
	},
	onThisPage: 'On this page',
	jump: {
		fullText: 'Full text',
		outline: 'Outline',
		themes: 'Main ideas',
		glossary: 'Words explained',
		keyVerses: 'Key verses',
		caution: 'Common misreadings',
		questions: 'Questions',
		commentary: 'Full commentary',
	},
	outline: (r) => `${r} outline, verse by verse`,
	themes: (r) => `The main ideas in ${r}`,
	glossary: (r) => `Words in ${r}, explained simply`,
	keyVerses: (r) => `Key verses in ${r}`,
	caution: (r) => `Common misreadings of ${r}`,
	faqs: (r) => `Common questions about ${r}`,
	relatedTopics: 'Related topics',
	glossaryIntro: 'Simple definitions for words that may be unfamiliar to a new reader.',
	relatedTopicLink: (title) => `Bible verses about ${title.toLowerCase()}`,
	textMissing: 'The translation we show does not include this book yet.',
	markdown: {
		scriptureNote:
			'_Scripture text is not reproduced in this file: the translations BibleHearth serves are licensed from their publishers and require a copyright notice beside the text. Every reference below links to the verse on BibleHearth, where the passage and its notice appear together._',
		source: 'Source',
		reviewed: 'Reviewed',
		copyright:
			'Original writing © BibleHearth. Licensed Scripture is not included in this file.',
	},
	commentaries: (r) => `What the commentaries say about ${r}`,
	readIn: (r) => `Read ${r} in`,
	readInOther: (r) => `Read ${r} in another translation:`,
	reviewedBy: (date) =>
		`Summary, outline and questions written and reviewed by BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Summary, Chapters, and Commentary`,
		description: (book, chapters) =>
			`Study ${book} (${chapters} ${chapters === 1 ? 'chapter' : 'chapters'}) with original chapter studies where available and notes from three classic commentaries.`,
		lede: (book, chapters, written) =>
			`The book of ${book} has ${chapters} ${chapters === 1 ? 'chapter' : 'chapters'}. Every chapter page carries notes from three commentaries.${
				written
					? ` ${written} ${written === 1 ? 'chapter also includes' : 'chapters also include'} an original BibleHearth study with the chapter text, outline, and glossary.`
					: ''
			}`,
		chaptersIn: (book) => `Chapters in ${book}`,
		writtenNote:
			'Highlighted chapters include an original BibleHearth study. The remaining chapters still include the commentary notes.',
		writtenIn: (book) => `Written summaries in ${book}`,
		schemaName: (book) => `${book} study and commentary`,
	},
	psalmNumbering: (hebrew) => `Psalm ${hebrew} in Hebrew numbering.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Part of Psalm ${hebrew} in Hebrew numbering (Septuagint ${septuagint}).`,
};

const TABLES: Readonly<Record<string, Strings>> = {
	en: EN,
	pt: PT,
	es: ES,
	'es-es': ES,
	'pt-pt': PT,
	fr: FR,
	ru: RU,
	ro: RO,
	id: ID,
	it: IT,
	de: DE,
	pl: PL,
};

export function strings(locale: Locale = DEFAULT_LOCALE): Strings {
	return TABLES[locale.code] ?? TABLES[DEFAULT_LOCALE.code]!;
}

export function stringsForLang(lang = 'en'): Strings {
	const code = lang.toLowerCase();
	return TABLES[code] ?? TABLES[code.split('-')[0] ?? 'en'] ?? EN;
}
