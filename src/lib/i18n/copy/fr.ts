import type { Strings } from '../strings';
import { counted } from './plural';
import type { FooterCopy, HubCopy } from './types';

const chapters = (n: number) => counted('fr', n, { one: 'chapitre', other: 'chapitres' });

export const strings: Strings = {
	home: 'Accueil',
	studyHub: 'Étude biblique',
	skipToContent: 'Aller au contenu',
	ogImageAlt: 'BibleHearth — lire et comprendre la Bible en ligne',
	nav: {
		primary: 'Navigation principale',
		languages: 'Langues',
		backHome: 'Retour à BibleHearth',
		chooseVersion: 'Choisir une traduction de la Bible',
		continueStudy: 'Poursuivre l’étude',
		aboutStudy: 'À propos de cette étude',
		study: 'Étude',
		topics: 'Thèmes',
		answers: 'Réponses',
		versions: 'Traductions',
		breadcrumb: 'Fil d’Ariane',
		pager: 'Navigation entre les chapitres',
	},
	testaments: {
		old: 'Ancien Testament',
		new: 'Nouveau Testament',
		deuterocanon: 'Livres deutérocanoniques',
	},
	toolbar: { version: 'Traduction', book: 'Livre', chapter: 'Chapitre', go: 'Aller' },
	errors: {
		notFound: 'Page introuvable',
		missingReference:
			'Cette page n’est pas disponible. Vérifiez la référence ou choisissez un autre chapitre.',
		version: 'Traduction indisponible',
		book: 'Livre indisponible',
		chapter: 'Chapitre indisponible',
		verse: 'Verset indisponible',
		retry: 'Le texte n’a pas pu être chargé. Réessayez dans quelques minutes.',
	},
	reader: {
		publisherInfo: (title) => `Informations de l’éditeur : ${title}`,
		chooseBook: 'Choisissez un livre pour commencer à lire.',
		selectChapter: 'Choisissez un chapitre à lire.',
		previousChapter: 'Chapitre précédent',
		nextChapter: 'Chapitre suivant',
		readOnlineFree: 'Lire en ligne gratuitement',
		readFullChapter: 'Lire le chapitre entier',
		compareTranslations: 'Comparer les traductions',
		understand: (r) => `Comprendre ${r}`,
		readStudy: (r) => `Lire l’étude : ${r}`,
		readCommentary: (r) => `Voir les notes : ${r}`,
		studyBlurbWithCommentary:
			'Avec un plan verset par verset, les mots difficiles expliqués et les questions fréquentes.',
		studyBlurbBriefOnly:
			'Avec un plan verset par verset, les mots difficiles expliqués et les questions fréquentes, dans un langage simple.',
	},
	onThisPage: 'Sur cette page',
	jump: {
		fullText: 'Texte complet',
		outline: 'Plan',
		themes: 'Idées principales',
		glossary: 'Mots expliqués',
		keyVerses: 'Versets clés',
		caution: 'Bien lire le texte',
		questions: 'Questions',
		commentary: 'Commentaire complet',
	},
	outline: (r) => `${r} : plan verset par verset`,
	themes: (r) => `${r} : les idées principales`,
	glossary: (r) => `${r} : les mots expliqués simplement`,
	keyVerses: (r) => `${r} : les versets clés`,
	caution: (r) => `${r} : comment bien lire ce texte`,
	faqs: (r) => `${r} : questions fréquentes`,
	relatedTopics: 'Thèmes associés',
	glossaryIntro:
		'Des définitions simples pour les mots qui peuvent être nouveaux quand on commence à lire la Bible.',
	relatedTopicLink: (title) => `Versets bibliques sur le thème : ${title.toLowerCase()}`,
	textMissing: 'La traduction que nous affichons ne contient pas encore ce livre.',
	markdown: {
		scriptureNote:
			'_Le texte biblique n’est pas reproduit dans ce fichier : les traductions proposées par BibleHearth sont utilisées sous licence de leurs éditeurs, qui demandent que la mention de droits d’auteur figure à côté du texte. Chaque référence ci-dessous renvoie à BibleHearth, où le passage et sa mention apparaissent ensemble._',
		source: 'Source',
		reviewed: 'Mis à jour le',
		copyright:
			'Texte original © BibleHearth. Les textes bibliques sous licence ne sont pas inclus dans ce fichier.',
	},
	commentaries: (r) => `${r} : ce que disent les commentaires`,
	readIn: (r) => `${r} dans d’autres traductions :`,
	readInOther: (r) => `${r} dans d’autres traductions :`,
	reviewedBy: (date) => `Résumé, plan et questions préparés par BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Étude biblique et chapitres`,
		description: (book, n) =>
			`${book} : ${chapters(n)}. Lisez les études déjà publiées, avec un plan verset par verset, les idées principales et les questions fréquentes.`,
		lede: (book, n, written) =>
			`${book} : ${chapters(n)}.${
				written
					? ` ${chapters(written)} ${written === 1 ? 'dispose' : 'disposent'} d’une étude écrite par BibleHearth, dans un langage simple.`
					: ''
			}`,
		chaptersIn: (book) => `${book} : chapitres`,
		writtenNote: 'Les chapitres mis en avant ont une étude originale de BibleHearth.',
		writtenIn: (book) => `${book} : études publiées`,
		schemaName: (book) => `${book} : étude biblique`,
	},
	psalmNumbering: (hebrew) => `Psaume ${hebrew} dans la numérotation hébraïque.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Partie du Psaume ${hebrew} dans la numérotation hébraïque (Septante ${septuagint}).`,
};

export const hubs: HubCopy = {
	'/': [
		'Lire et comprendre la Bible en français',
		'Choisissez une traduction de la Bible ou commencez par une étude. Chaque étude propose un plan de lecture, les mots difficiles expliqués et des réponses aux questions sur le texte.',
	],
	'/study': [
		'Études bibliques par chapitre',
		'Choisissez un livre ou allez directement au chapitre. Suivez le texte verset par verset et voyez comment les idées s’enchaînent du début à la fin.',
	],
	'/topics': [
		'Études bibliques par thème',
		'Quel sujet vous intéresse ? Choisissez un thème pour trouver les chapitres qui en parlent et lire chaque passage dans son contexte.',
	],
	'/answers': [
		'Questions et réponses sur la Bible',
		'Choisissez une question pour aller directement à la réponse dans l’étude du chapitre. Vous pourrez aussi y lire le passage en entier.',
	],
	'/versions': [
		'Traductions de la Bible en français',
		'Choisissez une traduction de la Bible en français. Sélectionnez ensuite le livre et le chapitre que vous voulez lire.',
	],
	chapters: 'Études par chapitre',
	start: 'Par où commencer ?',
	versionsUnavailable:
		'Les traductions n’ont pas pu être chargées. Réessayez dans quelques minutes.',
};

export const footer: FooterCopy = {
	aria: 'Pied de page',
	read: 'Lire',
	versions: 'Traductions de la Bible',
	votd: 'Verset du jour',
	studies: 'Études par chapitre',
	languages: 'Langues',
	topics: 'Thèmes',
	allTopics: 'Tous les thèmes',
	answers: 'Réponses',
	allAnswers: 'Toutes les questions',
	site: 'Ce site (en anglais)',
	about: 'À propos de BibleHearth',
	contact: 'Contact',
	attributions: 'Attributions',
	privacy: 'Confidentialité',
	licensing: [
		'BibleHearth affiche des textes bibliques sous licence de la Plateforme YouVersion, avec la mention de droits d’auteur de chaque éditeur. Voir les',
		'attributions et licences (en anglais)',
	],
};
