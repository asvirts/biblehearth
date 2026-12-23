import type { Strings } from '../strings';
import { counted } from './plural';
import type { FooterCopy, HubCopy } from './types';

const chapters = (n: number) => counted('it', n, { one: 'capitolo', other: 'capitoli' });

export const strings: Strings = {
	home: 'Home',
	studyHub: 'Studio biblico',
	skipToContent: 'Vai al contenuto',
	ogImageAlt: 'BibleHearth — leggere e capire la Bibbia online',
	nav: {
		primary: 'Navigazione principale',
		languages: 'Lingue',
		backHome: 'Torna a BibleHearth',
		chooseVersion: 'Scegli una versione della Bibbia',
		continueStudy: 'Continua lo studio',
		aboutStudy: 'Informazioni su questo studio',
		study: 'Studio',
		topics: 'Temi',
		answers: 'Risposte',
		versions: 'Versioni',
		breadcrumb: 'Percorso di navigazione',
		pager: 'Navigazione tra i capitoli',
	},
	testaments: {
		old: 'Antico Testamento',
		new: 'Nuovo Testamento',
		deuterocanon: 'Libri deuterocanonici',
	},
	toolbar: { version: 'Versione', book: 'Libro', chapter: 'Capitolo', go: 'Vai' },
	errors: {
		notFound: 'Pagina non trovata',
		missingReference:
			'Questa pagina non è disponibile. Controlla il riferimento o scegli un altro capitolo.',
		version: 'Versione non disponibile',
		book: 'Libro non disponibile',
		chapter: 'Capitolo non disponibile',
		verse: 'Versetto non disponibile',
		retry: 'Non è stato possibile caricare il testo. Riprova tra qualche minuto.',
	},
	reader: {
		publisherInfo: (title) => `Informazioni dell’editore: ${title}`,
		chooseBook: 'Scegli un libro per iniziare a leggere.',
		selectChapter: 'Scegli un capitolo da leggere.',
		previousChapter: 'Capitolo precedente',
		nextChapter: 'Capitolo successivo',
		readOnlineFree: 'Leggi online gratis',
		readFullChapter: 'Leggi il capitolo intero',
		compareTranslations: 'Confronta le traduzioni',
		understand: (r) => `Capire ${r}`,
		readStudy: (r) => `Leggi lo studio: ${r}`,
		readCommentary: (r) => `Vedi le note: ${r}`,
		studyBlurbWithCommentary:
			'Con uno schema versetto per versetto, le parole spiegate e le domande frequenti.',
		studyBlurbBriefOnly:
			'Con uno schema versetto per versetto, le parole spiegate e le domande frequenti, in un linguaggio semplice.',
	},
	onThisPage: 'In questa pagina',
	jump: {
		fullText: 'Testo completo',
		outline: 'Schema',
		themes: 'Idee principali',
		glossary: 'Parole spiegate',
		keyVerses: 'Versetti chiave',
		caution: 'Leggere con attenzione',
		questions: 'Domande',
		commentary: 'Commento completo',
	},
	outline: (r) => `${r}: schema versetto per versetto`,
	themes: (r) => `${r}: le idee principali`,
	glossary: (r) => `${r}: le parole spiegate in modo semplice`,
	keyVerses: (r) => `${r}: i versetti chiave`,
	caution: (r) => `${r}: come leggere bene il testo`,
	faqs: (r) => `${r}: domande frequenti`,
	relatedTopics: 'Temi collegati',
	glossaryIntro:
		'Definizioni semplici per le parole che possono essere nuove per chi comincia a leggere la Bibbia.',
	relatedTopicLink: (title) => `Versetti biblici sul tema: ${title.toLowerCase()}`,
	textMissing: 'La traduzione che mostriamo non contiene ancora questo libro.',
	markdown: {
		scriptureNote:
			'_Il testo biblico non è riprodotto in questo file: le traduzioni offerte da BibleHearth compaiono insieme alle indicazioni di chi le pubblica. Ogni riferimento qui sotto porta a BibleHearth, dove il brano e la sua nota appaiono insieme._',
		source: 'Fonte',
		reviewed: 'Aggiornato il',
		copyright: 'Testo originale © BibleHearth. Il testo biblico non è incluso in questo file.',
	},
	commentaries: (r) => `${r}: che cosa dicono i commentari`,
	readIn: (r) => `${r} in altre traduzioni:`,
	readInOther: (r) => `${r} in altre traduzioni:`,
	reviewedBy: (date) => `Riassunto, schema e domande preparati da BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Studio biblico e capitoli`,
		description: (book, n) =>
			`${book}: ${chapters(n)}. Leggi gli studi già pubblicati, con lo schema versetto per versetto, le idee principali e le domande frequenti.`,
		lede: (book, n, written) =>
			`${book}: ${chapters(n)}.${
				written
					? ` ${chapters(written)} ${written === 1 ? 'ha' : 'hanno'} uno studio scritto da BibleHearth, in un linguaggio semplice.`
					: ''
			}`,
		chaptersIn: (book) => `${book}: capitoli`,
		writtenNote: 'I capitoli in evidenza hanno uno studio originale di BibleHearth.',
		writtenIn: (book) => `${book}: studi pubblicati`,
		schemaName: (book) => `${book}: studio biblico`,
	},
	psalmNumbering: (hebrew) => `Salmo ${hebrew} nella numerazione ebraica.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Parte del Salmo ${hebrew} nella numerazione ebraica (Settanta ${septuagint}).`,
};

export const hubs: HubCopy = {
	'/': [
		'Leggere e capire la Bibbia in italiano',
		'Scegli una versione della Bibbia oppure comincia da uno studio. Ogni studio offre uno schema di lettura, le parole spiegate e le risposte alle domande sul testo.',
	],
	'/study': [
		'Studi biblici per capitolo',
		'Scegli un libro o vai direttamente al capitolo. Segui il testo versetto per versetto e scopri come le idee si collegano dall’inizio alla fine.',
	],
	'/topics': [
		'Studi biblici per tema',
		'Quale argomento ti interessa? Scegli un tema per trovare i capitoli che ne parlano e leggere ogni brano nel suo contesto.',
	],
	'/answers': [
		'Domande e risposte sulla Bibbia',
		'Scegli una domanda per andare direttamente alla risposta nello studio del capitolo. Lì puoi anche leggere il brano completo.',
	],
	'/versions': [
		'Versioni della Bibbia in italiano',
		'Scegli una versione della Bibbia in italiano. Poi seleziona il libro e il capitolo che vuoi leggere.',
	],
	chapters: 'Studi per capitolo',
	start: 'Da dove cominciare?',
	versionsUnavailable: 'Non è stato possibile caricare le versioni. Riprova tra qualche minuto.',
};

export const footer: FooterCopy = {
	aria: 'Piè di pagina',
	read: 'Leggi',
	versions: 'Versioni della Bibbia',
	votd: 'Versetto del giorno',
	studies: 'Studi per capitolo',
	languages: 'Lingue',
	topics: 'Temi',
	allTopics: 'Tutti i temi',
	answers: 'Risposte',
	allAnswers: 'Tutte le domande',
	site: 'Questo sito (in inglese)',
	about: 'Informazioni su BibleHearth',
	contact: 'Contatti',
	attributions: 'Attribuzioni',
	privacy: 'Privacy',
	licensing: [
		'BibleHearth mostra testi biblici della Piattaforma YouVersion insieme alle indicazioni sul copyright di ciascun editore. Vedi',
		'attribuzioni e licenze (in inglese)',
	],
};
