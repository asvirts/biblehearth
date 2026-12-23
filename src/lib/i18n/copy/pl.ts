import type { Strings } from '../strings';
import { counted } from './plural';
import type { FooterCopy, HubCopy } from './types';

const chapters = (n: number) =>
	counted('pl', n, { one: 'rozdział', few: 'rozdziały', other: 'rozdziałów' });

export const strings: Strings = {
	home: 'Strona główna',
	studyHub: 'Studium biblijne',
	skipToContent: 'Przejdź do treści',
	ogImageAlt: 'BibleHearth — czytaj i rozumiej Biblię online',
	nav: {
		primary: 'Nawigacja główna',
		languages: 'Języki',
		backHome: 'Wróć do BibleHearth',
		chooseVersion: 'Wybierz przekład Biblii',
		continueStudy: 'Czytaj dalej',
		aboutStudy: 'O tym opracowaniu',
		study: 'Studium',
		topics: 'Tematy',
		answers: 'Odpowiedzi',
		versions: 'Przekłady',
		breadcrumb: 'Ścieżka nawigacji',
		pager: 'Nawigacja między rozdziałami',
	},
	testaments: {
		old: 'Stary Testament',
		new: 'Nowy Testament',
		deuterocanon: 'Księgi deuterokanoniczne',
	},
	toolbar: { version: 'Przekład', book: 'Księga', chapter: 'Rozdział', go: 'Przejdź' },
	errors: {
		notFound: 'Nie znaleziono strony',
		missingReference:
			'Ta strona jest niedostępna. Sprawdź odnośnik lub wybierz inny rozdział.',
		version: 'Przekład niedostępny',
		book: 'Księga niedostępna',
		chapter: 'Rozdział niedostępny',
		verse: 'Werset niedostępny',
		retry: 'Nie udało się wczytać tekstu. Spróbuj ponownie za kilka minut.',
	},
	reader: {
		publisherInfo: (title) => `Informacje wydawcy: ${title}`,
		chooseBook: 'Wybierz księgę, aby zacząć czytać.',
		selectChapter: 'Wybierz rozdział do czytania.',
		previousChapter: 'Poprzedni rozdział',
		nextChapter: 'Następny rozdział',
		readOnlineFree: 'Czytaj online za darmo',
		readFullChapter: 'Czytaj cały rozdział',
		compareTranslations: 'Porównaj przekłady',
		understand: (r) => `${r}: jak zrozumieć ten rozdział`,
		readStudy: (r) => `Czytaj opracowanie: ${r}`,
		readCommentary: (r) => `Zobacz uwagi: ${r}`,
		studyBlurbWithCommentary:
			'Znajdziesz tu plan werset po wersecie, objaśnienia trudnych słów i częste pytania.',
		studyBlurbBriefOnly:
			'Znajdziesz tu plan werset po wersecie, objaśnienia trudnych słów i odpowiedzi na częste pytania, napisane prostym językiem.',
	},
	onThisPage: 'Na tej stronie',
	jump: {
		fullText: 'Pełny tekst',
		outline: 'Plan',
		themes: 'Główne myśli',
		glossary: 'Objaśnienia słów',
		keyVerses: 'Kluczowe wersety',
		caution: 'Czytaj uważnie',
		questions: 'Pytania',
		commentary: 'Pełny komentarz',
	},
	outline: (r) => `${r}: plan werset po wersecie`,
	themes: (r) => `${r}: główne myśli`,
	glossary: (r) => `${r}: trudne słowa wyjaśnione prosto`,
	keyVerses: (r) => `${r}: kluczowe wersety`,
	caution: (r) => `${r}: co łatwo źle zrozumieć`,
	faqs: (r) => `${r}: częste pytania`,
	relatedTopics: 'Powiązane tematy',
	glossaryIntro:
		'Proste objaśnienia słów, które mogą być nowe dla osób zaczynających czytać Biblię.',
	relatedTopicLink: (title) => `Wersety biblijne na temat: ${title.toLowerCase()}`,
	textMissing: 'Przekład, który pokazujemy, nie zawiera jeszcze tej księgi.',
	markdown: {
		scriptureNote:
			'_Tekst biblijny nie jest zamieszczony w tym pliku: przekłady w BibleHearth są udostępniane na licencji wydawców, którzy wymagają, by obok tekstu znajdowała się informacja o prawach autorskich. Każdy odnośnik poniżej prowadzi do BibleHearth, gdzie fragment i ta informacja są widoczne razem._',
		source: 'Źródło',
		reviewed: 'Zaktualizowano',
		copyright:
			'Tekst oryginalny © BibleHearth. Licencjonowany tekst biblijny nie jest częścią tego pliku.',
	},
	commentaries: (r) => `${r}: co mówią komentarze`,
	readIn: (r) => `${r} w innych przekładach:`,
	readInOther: (r) => `${r} w innych przekładach:`,
	reviewedBy: (date) => `Streszczenie, plan i pytania przygotowane przez BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Studium biblijne i rozdziały`,
		description: (book, n) =>
			`${book}: ${chapters(n)}. Czytaj gotowe opracowania z planem werset po wersecie, głównymi myślami i częstymi pytaniami.`,
		lede: (book, n, written) =>
			`${book}: ${chapters(n)}.${
				written ? ` Opracowania BibleHearth napisane prostym językiem: ${written}.` : ''
			}`,
		chaptersIn: (book) => `${book}: rozdziały`,
		writtenNote: 'Wyróżnione rozdziały mają własne opracowanie BibleHearth.',
		writtenIn: (book) => `${book}: gotowe opracowania`,
		schemaName: (book) => `${book}: studium biblijne`,
	},
	psalmNumbering: (hebrew) => `Psalm ${hebrew} w numeracji hebrajskiej.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Część Psalmu ${hebrew} w numeracji hebrajskiej (Septuaginta ${septuagint}).`,
};

export const hubs: HubCopy = {
	'/': [
		'Czytaj i rozumiej Biblię po polsku',
		'Wybierz przekład Biblii albo zacznij od opracowania. W każdym znajdziesz plan czytania, objaśnienia trudnych słów i odpowiedzi na pytania o tekst.',
	],
	'/study': [
		'Opracowania biblijne według rozdziałów',
		'Wybierz księgę lub przejdź od razu do rozdziału. Czytaj tekst werset po wersecie i zobacz, jak myśli łączą się od początku do końca.',
	],
	'/topics': [
		'Biblia według tematów',
		'Jaki temat Cię interesuje? Wybierz go, aby znaleźć rozdziały, które o nim mówią, i przeczytać każdy fragment w jego kontekście.',
	],
	'/answers': [
		'Pytania i odpowiedzi o Biblii',
		'Wybierz pytanie, aby przejść od razu do odpowiedzi w opracowaniu rozdziału. Tam przeczytasz też cały fragment.',
	],
	'/versions': [
		'Polskie przekłady Biblii',
		'Wybierz polski przekład Biblii. Następnie wskaż księgę i rozdział, który chcesz przeczytać.',
	],
	chapters: 'Opracowania według rozdziałów',
	start: 'Od czego zacząć?',
	versionsUnavailable: 'Nie udało się wczytać przekładów. Spróbuj ponownie za kilka minut.',
};

export const footer: FooterCopy = {
	aria: 'Stopka',
	read: 'Czytaj',
	versions: 'Przekłady Biblii',
	votd: 'Werset dnia',
	studies: 'Opracowania rozdziałów',
	languages: 'Języki',
	topics: 'Tematy',
	allTopics: 'Wszystkie tematy',
	answers: 'Odpowiedzi',
	allAnswers: 'Wszystkie pytania',
	site: 'Ta strona (po angielsku)',
	about: 'O BibleHearth',
	contact: 'Kontakt',
	attributions: 'Źródła i autorzy',
	privacy: 'Prywatność',
	licensing: [
		'BibleHearth wyświetla licencjonowane teksty biblijne z Platformy YouVersion wraz z informacją o prawach autorskich każdego wydawcy. Zobacz',
		'źródła i licencje (po angielsku)',
	],
};
