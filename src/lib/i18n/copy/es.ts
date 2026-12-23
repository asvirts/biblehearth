import type { Strings } from '../strings';
import type { FooterCopy, HubCopy } from './types';

export const strings: Strings = {
	home: 'Inicio',
	studyHub: 'Estudio bíblico',
	skipToContent: 'Saltar al contenido',
	ogImageAlt: 'BibleHearth — lee y entiende la Biblia en línea',
	nav: {
		primary: 'Navegación principal',
		languages: 'Idiomas',
		backHome: 'Volver a BibleHearth',
		chooseVersion: 'Elegir una versión de la Biblia',
		continueStudy: 'Sigue estudiando',
		aboutStudy: 'Sobre el estudio',
		study: 'Estudio',
		topics: 'Temas',
		answers: 'Respuestas',
		versions: 'Versiones',
		breadcrumb: 'Ruta de navegación',
		pager: 'Navegación de capítulos',
	},
	testaments: {
		old: 'Antiguo Testamento',
		new: 'Nuevo Testamento',
		deuterocanon: 'Deuterocanónicos',
	},
	toolbar: {
		version: 'Versión',
		book: 'Libro',
		chapter: 'Capítulo',
		go: 'Ir',
	},
	errors: {
		notFound: 'Página no encontrada',
		missingReference: 'Esta página no está disponible. Revisa la referencia o elige otro capítulo.',
		version: 'Versión no disponible',
		book: 'Libro no disponible',
		chapter: 'Capítulo no disponible',
		verse: 'Versículo no disponible',
		retry: 'No se pudo cargar el texto. Vuelve a intentarlo en unos minutos.',
	},
	reader: {
		publisherInfo: (title) => `Información de la editorial de ${title}`,
		chooseBook: 'Elige un libro para empezar a leer.',
		selectChapter: 'Elige un capítulo para leer.',
		previousChapter: 'Capítulo anterior',
		nextChapter: 'Capítulo siguiente',
		readOnlineFree: 'Leer en línea gratis',
		readFullChapter: 'Leer el capítulo completo',
		compareTranslations: 'Comparar traducciones',
		understand: (r) => `Entiende ${r}`,
		readStudy: (r) => `Leer el estudio de ${r}`,
		readCommentary: (r) => `Ver notas sobre ${r}`,
		studyBlurbWithCommentary:
			'Incluye recorrido versículo por versículo, palabras explicadas y preguntas frecuentes.',
		studyBlurbBriefOnly:
			'Incluye recorrido versículo por versículo, palabras explicadas y preguntas frecuentes en lenguaje sencillo.',
	},
	onThisPage: 'En esta página',
	jump: {
		fullText: 'Texto completo',
		outline: 'Recorrido',
		themes: 'Ideas principales',
		glossary: 'Palabras explicadas',
		keyVerses: 'Versículos clave',
		caution: 'Lectura cuidadosa',
		questions: 'Preguntas',
		commentary: 'Comentario completo',
	},
	outline: (r) => `${r}: recorrido versículo por versículo`,
	themes: (r) => `${r}: las ideas principales`,
	glossary: (r) => `${r}: palabras explicadas de forma sencilla`,
	keyVerses: (r) => `${r}: versículos clave`,
	caution: (r) => `${r}: cómo leer el texto con cuidado`,
	faqs: (r) => `${r}: preguntas frecuentes`,
	relatedTopics: 'Temas relacionados',
	glossaryIntro:
		'Definiciones sencillas para palabras que pueden resultar nuevas al comenzar a leer la Biblia.',
	relatedTopicLink: (title) => `Versículos bíblicos sobre ${title.toLowerCase()}`,
	textMissing: 'La traducción que mostramos todavía no incluye este libro.',
	markdown: {
		scriptureNote:
			'_El texto bíblico no se reproduce en este archivo: las traducciones que ofrece BibleHearth tienen licencia de sus editoriales y requieren que el aviso de derechos de autor aparezca junto al texto. Cada referencia enlaza con el versículo en BibleHearth, donde la traducción y su aviso aparecen juntos._',
		source: 'Fuente',
		reviewed: 'Actualizado el',
		copyright:
			'Texto original © BibleHearth. Las Escrituras con licencia no están incluidas en este archivo.',
	},
	commentaries: (r) => `${r}: lo que dicen los comentarios`,
	readIn: (r) => `${r} en otras traducciones:`,
	readInOther: (r) => `${r} en otras traducciones:`,
	reviewedBy: (date) => `Resumen, recorrido y preguntas preparados por BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Estudio bíblico y capítulos`,
		description: (book, chapters) =>
			`${book}: ${chapters} ${chapters === 1 ? 'capítulo' : 'capítulos'}. Lee los estudios ya escritos, con recorrido versículo por versículo, ideas principales y preguntas frecuentes.`,
		lede: (book, chapters, written) =>
			`${book}: ${chapters} ${chapters === 1 ? 'capítulo' : 'capítulos'}.${
				written
					? ` ${written} ${written === 1 ? 'capítulo tiene' : 'capítulos tienen'} un estudio escrito por nosotros, en lenguaje sencillo.`
					: ''
			}`,
		chaptersIn: (book) => `${book}: capítulos`,
		writtenNote: 'Los capítulos destacados tienen un estudio original de BibleHearth.',
		writtenIn: (book) => `${book}: estudios escritos`,
		schemaName: (book) => `${book}: estudio bíblico`,
	},
	psalmNumbering: (hebrew) => `Salmo ${hebrew} en la numeración hebraica.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Parte del Salmo ${hebrew} en la numeración hebraica (Septuaginta ${septuagint}).`,
};

export const hubs: HubCopy = {
	'/': [
		'Lee y entiende la Biblia en español',
		'Elige una versión de la Biblia para leer o empieza con un estudio. Cada estudio incluye un recorrido por el texto, un glosario y respuestas a preguntas frecuentes.',
	],
	'/study': [
		'Estudios bíblicos por capítulo',
		'Elige un libro o ve directamente al capítulo. Recorre el texto versículo por versículo y descubre cómo se relacionan las ideas de principio a fin.',
	],
	'/topics': [
		'Estudios bíblicos por tema',
		'¿Qué tema te interesa? Elige uno para encontrar los capítulos que hablan de él y leer cada pasaje en su contexto.',
	],
	'/answers': [
		'Preguntas y respuestas sobre la Biblia',
		'Elige una pregunta para ir directamente a la respuesta en el estudio del capítulo. Allí también podrás leer el pasaje completo.',
	],
	'/versions': [
		'Versiones de la Biblia en español',
		'Elige una versión de la Biblia en español. Después, selecciona el libro y el capítulo que quieras leer.',
	],
	chapters: 'Estudios por capítulo',
	start: '¿Por dónde empezar?',
	versionsUnavailable: 'No se pudieron cargar las versiones. Vuelve a intentarlo en unos minutos.',
};

export const footer: FooterCopy = {
	aria: 'Pie de página',
	read: 'Leer',
	versions: 'Versiones de la Biblia',
	votd: 'Versículo del día',
	studies: 'Estudios por capítulo',
	languages: 'Idiomas',
	topics: 'Temas',
	allTopics: 'Todos los temas',
	answers: 'Respuestas',
	allAnswers: 'Todas las preguntas',
	site: 'Este sitio (en inglés)',
	about: 'Acerca de BibleHearth',
	contact: 'Contacto',
	attributions: 'Atribuciones',
	privacy: 'Privacidad',
	licensing: [
		'BibleHearth muestra Escrituras con licencia de la Plataforma YouVersion junto con el aviso de derechos de autor de cada editorial. Ver',
		'atribuciones y licencias (en inglés)',
	],
};
