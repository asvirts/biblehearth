import type { Strings } from '../strings';
import { counted } from './plural';
import type { FooterCopy, HubCopy } from './types';

const chapters = (n: number) =>
	counted('ro', n, { one: 'capitol', few: 'capitole', other: 'de capitole' });

export const strings: Strings = {
	home: 'Acasă',
	studyHub: 'Studiu biblic',
	skipToContent: 'Mergi la conținut',
	ogImageAlt: 'BibleHearth — citește și înțelege Biblia online',
	nav: {
		primary: 'Navigare principală',
		languages: 'Limbi',
		backHome: 'Înapoi la BibleHearth',
		chooseVersion: 'Alege o traducere a Bibliei',
		continueStudy: 'Continuă studiul',
		aboutStudy: 'Despre acest studiu',
		study: 'Studiu',
		topics: 'Teme',
		answers: 'Răspunsuri',
		versions: 'Traduceri',
		breadcrumb: 'Cale de navigare',
		pager: 'Navigare între capitole',
	},
	testaments: {
		old: 'Vechiul Testament',
		new: 'Noul Testament',
		deuterocanon: 'Cărți deuterocanonice',
	},
	toolbar: { version: 'Traducere', book: 'Carte', chapter: 'Capitol', go: 'Mergi' },
	errors: {
		notFound: 'Pagina nu a fost găsită',
		missingReference:
			'Această pagină nu este disponibilă. Verifică referința sau alege alt capitol.',
		version: 'Traducere indisponibilă',
		book: 'Carte indisponibilă',
		chapter: 'Capitol indisponibil',
		verse: 'Verset indisponibil',
		retry: 'Textul nu a putut fi încărcat. Încearcă din nou peste câteva minute.',
	},
	reader: {
		publisherInfo: (title) => `Informații de la editură: ${title}`,
		chooseBook: 'Alege o carte ca să începi să citești.',
		selectChapter: 'Alege un capitol de citit.',
		previousChapter: 'Capitolul anterior',
		nextChapter: 'Capitolul următor',
		readOnlineFree: 'Citește online gratuit',
		readFullChapter: 'Citește tot capitolul',
		compareTranslations: 'Compară traducerile',
		understand: (r) => `Înțelege ${r}`,
		readStudy: (r) => `Citește studiul: ${r}`,
		readCommentary: (r) => `Vezi notele: ${r}`,
		studyBlurbWithCommentary:
			'Cu un plan verset cu verset, cuvinte explicate și întrebări frecvente.',
		studyBlurbBriefOnly:
			'Cu un plan verset cu verset, cuvinte explicate și răspunsuri la întrebări frecvente, într-un limbaj simplu.',
	},
	onThisPage: 'Pe această pagină',
	jump: {
		fullText: 'Textul complet',
		outline: 'Plan',
		themes: 'Idei principale',
		glossary: 'Cuvinte explicate',
		keyVerses: 'Versete-cheie',
		caution: 'De citit cu atenție',
		questions: 'Întrebări',
		commentary: 'Comentariul complet',
	},
	outline: (r) => `${r}: plan verset cu verset`,
	themes: (r) => `${r}: ideile principale`,
	glossary: (r) => `${r}: cuvinte explicate simplu`,
	keyVerses: (r) => `${r}: versete-cheie`,
	caution: (r) => `${r}: ce se înțelege ușor greșit`,
	faqs: (r) => `${r}: întrebări frecvente`,
	relatedTopics: 'Teme înrudite',
	glossaryIntro:
		'Definiții simple pentru cuvinte care pot fi noi pentru cine începe să citească Biblia.',
	relatedTopicLink: (title) => `Versete biblice pe tema: ${title.toLowerCase()}`,
	textMissing: 'Traducerea pe care o afișăm nu conține încă această carte.',
	markdown: {
		scriptureNote:
			'_Textul biblic nu este reprodus în acest fișier: traducerile oferite de BibleHearth sunt folosite cu licență de la edituri, care cer ca nota privind drepturile de autor să apară lângă text. Fiecare referință de mai jos duce la BibleHearth, unde pasajul și nota apar împreună._',
		source: 'Sursă',
		reviewed: 'Actualizat la',
		copyright:
			'Text original © BibleHearth. Textele biblice licențiate nu sunt incluse în acest fișier.',
	},
	commentaries: (r) => `${r}: ce spun comentariile`,
	readIn: (r) => `${r} în alte traduceri:`,
	readInOther: (r) => `${r} în alte traduceri:`,
	reviewedBy: (date) => `Rezumat, plan și întrebări pregătite de BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Studiu biblic și capitole`,
		description: (book, n) =>
			`${book}: ${chapters(n)}. Citește studiile publicate, cu plan verset cu verset, idei principale și întrebări frecvente.`,
		lede: (book, n, written) =>
			`${book}: ${chapters(n)}.${
				written
					? ` ${chapters(written)} ${written === 1 ? 'are' : 'au'} un studiu scris de BibleHearth, într-un limbaj simplu.`
					: ''
			}`,
		chaptersIn: (book) => `${book}: capitole`,
		writtenNote: 'Capitolele evidențiate au un studiu original BibleHearth.',
		writtenIn: (book) => `${book}: studii publicate`,
		schemaName: (book) => `${book}: studiu biblic`,
	},
	psalmNumbering: (hebrew) => `Psalmul ${hebrew} în numerotarea ebraică.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Parte din Psalmul ${hebrew} în numerotarea ebraică (Septuaginta ${septuagint}).`,
};

export const hubs: HubCopy = {
	'/': [
		'Citește și înțelege Biblia în română',
		'Alege o traducere a Bibliei sau începe cu un studiu. Fiecare studiu are un plan de lectură, cuvinte explicate și răspunsuri la întrebări despre text.',
	],
	'/study': [
		'Studii biblice pe capitole',
		'Alege o carte sau mergi direct la capitol. Urmărește textul verset cu verset și vezi cum se leagă ideile de la început până la sfârșit.',
	],
	'/topics': [
		'Studii biblice pe teme',
		'Ce subiect te interesează? Alege o temă ca să găsești capitolele care vorbesc despre ea și citește fiecare pasaj în contextul lui.',
	],
	'/answers': [
		'Întrebări și răspunsuri despre Biblie',
		'Alege o întrebare și mergi direct la răspuns, în studiul capitolului. Acolo poți citi și pasajul întreg.',
	],
	'/versions': [
		'Traduceri ale Bibliei în română',
		'Alege o traducere a Bibliei în limba română. Apoi selectează cartea și capitolul pe care vrei să îl citești.',
	],
	chapters: 'Studii pe capitole',
	start: 'De unde să începi?',
	versionsUnavailable: 'Traducerile nu au putut fi încărcate. Încearcă din nou peste câteva minute.',
};

export const footer: FooterCopy = {
	aria: 'Subsol',
	read: 'Citește',
	versions: 'Traduceri ale Bibliei',
	votd: 'Versetul zilei',
	studies: 'Studii pe capitole',
	languages: 'Limbi',
	topics: 'Teme',
	allTopics: 'Toate temele',
	answers: 'Răspunsuri',
	allAnswers: 'Toate întrebările',
	site: 'Acest site (în engleză)',
	about: 'Despre BibleHearth',
	contact: 'Contact',
	attributions: 'Surse și licențe',
	privacy: 'Confidențialitate',
	licensing: [
		'BibleHearth afișează texte biblice licențiate de pe Platforma YouVersion, împreună cu nota privind drepturile de autor a fiecărei edituri. Vezi',
		'sursele și licențele (în engleză)',
	],
};
