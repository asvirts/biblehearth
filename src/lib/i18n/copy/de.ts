import type { Strings } from '../strings';
import { counted } from './plural';
import type { FooterCopy, HubCopy } from './types';

const chapters = (n: number) => counted('de', n, { other: 'Kapitel' });

export const strings: Strings = {
	home: 'Startseite',
	studyHub: 'Bibelstudium',
	skipToContent: 'Zum Inhalt springen',
	ogImageAlt: 'BibleHearth — die Bibel online lesen und verstehen',
	nav: {
		primary: 'Hauptnavigation',
		languages: 'Sprachen',
		backHome: 'Zurück zu BibleHearth',
		chooseVersion: 'Eine Bibelübersetzung wählen',
		continueStudy: 'Weiterlesen',
		aboutStudy: 'Über diese Auslegung',
		study: 'Studium',
		topics: 'Themen',
		answers: 'Antworten',
		versions: 'Übersetzungen',
		breadcrumb: 'Brotkrumennavigation',
		pager: 'Kapitelnavigation',
	},
	testaments: {
		old: 'Altes Testament',
		new: 'Neues Testament',
		deuterocanon: 'Deuterokanonische Bücher',
	},
	toolbar: { version: 'Übersetzung', book: 'Buch', chapter: 'Kapitel', go: 'Los' },
	errors: {
		notFound: 'Seite nicht gefunden',
		missingReference:
			'Diese Seite ist nicht verfügbar. Prüfe die Bibelstelle oder wähle ein anderes Kapitel.',
		version: 'Übersetzung nicht verfügbar',
		book: 'Buch nicht verfügbar',
		chapter: 'Kapitel nicht verfügbar',
		verse: 'Vers nicht verfügbar',
		retry: 'Der Text konnte nicht geladen werden. Versuche es in ein paar Minuten noch einmal.',
	},
	reader: {
		publisherInfo: (title) => `Angaben des Verlags zu: ${title}`,
		chooseBook: 'Wähle ein Buch, um mit dem Lesen zu beginnen.',
		selectChapter: 'Wähle ein Kapitel zum Lesen.',
		previousChapter: 'Vorheriges Kapitel',
		nextChapter: 'Nächstes Kapitel',
		readOnlineFree: 'Kostenlos online lesen',
		readFullChapter: 'Das ganze Kapitel lesen',
		compareTranslations: 'Übersetzungen vergleichen',
		understand: (r) => `${r} verstehen`,
		readStudy: (r) => `Zur Auslegung von ${r}`,
		readCommentary: (r) => `Zu den Anmerkungen: ${r}`,
		studyBlurbWithCommentary:
			'Mit einer Gliederung Vers für Vers, erklärten Begriffen und häufigen Fragen.',
		studyBlurbBriefOnly:
			'Mit einer Gliederung Vers für Vers, erklärten Begriffen und Antworten auf häufige Fragen in einfacher Sprache.',
	},
	onThisPage: 'Auf dieser Seite',
	jump: {
		fullText: 'Ganzer Text',
		outline: 'Gliederung',
		themes: 'Hauptgedanken',
		glossary: 'Begriffe erklärt',
		keyVerses: 'Wichtige Verse',
		caution: 'Genau hinsehen',
		questions: 'Fragen',
		commentary: 'Ganzer Kommentar',
	},
	outline: (r) => `${r}: Gliederung Vers für Vers`,
	themes: (r) => `${r}: die Hauptgedanken`,
	glossary: (r) => `${r}: Begriffe einfach erklärt`,
	keyVerses: (r) => `${r}: wichtige Verse`,
	caution: (r) => `${r}: was leicht missverstanden wird`,
	faqs: (r) => `${r}: häufige Fragen`,
	relatedTopics: 'Verwandte Themen',
	glossaryIntro:
		'Einfache Erklärungen für Wörter, die neu sein können, wenn man anfängt, die Bibel zu lesen.',
	relatedTopicLink: (title) => `Bibelverse zum Thema ${title}`,
	textMissing: 'Die Übersetzung, die wir anzeigen, enthält dieses Buch noch nicht.',
	markdown: {
		scriptureNote:
			'_Der Bibeltext ist in dieser Datei nicht enthalten: Die Übersetzungen bei BibleHearth sind von ihren Verlagen lizenziert und müssen zusammen mit dem Urheberrechtshinweis erscheinen. Jede Bibelstelle unten führt zu BibleHearth, wo Text und Hinweis zusammen stehen._',
		source: 'Quelle',
		reviewed: 'Aktualisiert am',
		copyright:
			'Originaltext © BibleHearth. Lizenzierte Bibeltexte sind in dieser Datei nicht enthalten.',
	},
	commentaries: (r) => `${r}: was die Kommentare sagen`,
	readIn: (r) => `${r} in anderen Übersetzungen:`,
	readInOther: (r) => `${r} in anderen Übersetzungen:`,
	reviewedBy: (date) =>
		`Zusammenfassung, Gliederung und Fragen erstellt von BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Bibelstudium und Kapitel`,
		description: (book, n) =>
			`${book}: ${chapters(n)}. Lies die bereits veröffentlichten Auslegungen mit Gliederung Vers für Vers, Hauptgedanken und häufigen Fragen.`,
		lede: (book, n, written) =>
			`${book}: ${chapters(n)}.${
				written
					? ` Zu ${written === 1 ? 'einem Kapitel' : `${written} Kapiteln`} gibt es eine Auslegung von BibleHearth in einfacher Sprache.`
					: ''
			}`,
		chaptersIn: (book) => `${book}: Kapitel`,
		writtenNote: 'Zu den hervorgehobenen Kapiteln gibt es eine eigene Auslegung von BibleHearth.',
		writtenIn: (book) => `${book}: veröffentlichte Auslegungen`,
		schemaName: (book) => `${book}: Bibelstudium`,
	},
	psalmNumbering: (hebrew) => `Psalm ${hebrew} nach hebräischer Zählung.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Teil von Psalm ${hebrew} nach hebräischer Zählung (Septuaginta ${septuagint}).`,
};

export const hubs: HubCopy = {
	'/': [
		'Die Bibel auf Deutsch lesen und verstehen',
		'Wähle eine Bibelübersetzung oder beginne mit einer Auslegung. Jede enthält eine Gliederung, erklärte Begriffe und Antworten auf Fragen zum Text.',
	],
	'/study': [
		'Bibelauslegungen Kapitel für Kapitel',
		'Wähle ein Buch oder gehe direkt zum Kapitel. Lies den Text Vers für Vers und sieh, wie die Gedanken von Anfang bis Ende zusammenhängen.',
	],
	'/topics': [
		'Die Bibel nach Themen',
		'Welches Thema beschäftigt dich? Wähle eines aus und finde die Kapitel, die davon handeln. So liest du jede Stelle in ihrem Zusammenhang.',
	],
	'/answers': [
		'Fragen und Antworten zur Bibel',
		'Wähle eine Frage und du kommst direkt zur Antwort in der Auslegung des Kapitels. Dort kannst du auch den ganzen Abschnitt lesen.',
	],
	'/versions': [
		'Deutsche Bibelübersetzungen',
		'Wähle eine deutsche Bibelübersetzung. Danach suchst du das Buch und das Kapitel aus, das du lesen möchtest.',
	],
	chapters: 'Auslegungen nach Kapiteln',
	start: 'Womit anfangen?',
	versionsUnavailable:
		'Die Übersetzungen konnten nicht geladen werden. Versuche es in ein paar Minuten noch einmal.',
};

export const footer: FooterCopy = {
	aria: 'Fußzeile',
	read: 'Lesen',
	versions: 'Bibelübersetzungen',
	votd: 'Vers des Tages',
	studies: 'Auslegungen nach Kapiteln',
	languages: 'Sprachen',
	topics: 'Themen',
	allTopics: 'Alle Themen',
	answers: 'Antworten',
	allAnswers: 'Alle Fragen',
	site: 'Diese Website (auf Englisch)',
	about: 'Über BibleHearth',
	contact: 'Kontakt',
	attributions: 'Quellenangaben',
	privacy: 'Datenschutz',
	licensing: [
		'BibleHearth zeigt lizenzierte Bibeltexte der YouVersion-Plattform zusammen mit dem Urheberrechtshinweis des jeweiligen Verlags. Siehe',
		'Quellenangaben und Lizenzen (auf Englisch)',
	],
};
