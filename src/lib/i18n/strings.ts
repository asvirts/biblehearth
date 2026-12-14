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

const PT: Strings = {
	home: 'Início',
	studyHub: 'Estudo bíblico',
	skipToContent: 'Ir para o conteúdo',
	ogImageAlt: 'BibleHearth — leia e entenda a Bíblia online',
	nav: {
		primary: 'Navegação principal',
		languages: 'Idiomas',
		backHome: 'Voltar ao BibleHearth',
		chooseVersion: 'Escolher uma versão da Bíblia',
		continueStudy: 'Continue o estudo',
		aboutStudy: 'Sobre o estudo',
		study: 'Estudo',
		topics: 'Temas',
		answers: 'Respostas',
		versions: 'Versões',
		breadcrumb: 'Navegação estrutural',
		pager: 'Navegação de capítulos',
	},
	testaments: {
		old: 'Antigo Testamento',
		new: 'Novo Testamento',
		deuterocanon: 'Deuterocanônicos',
	},
	toolbar: {
		version: 'Versão',
		book: 'Livro',
		chapter: 'Capítulo',
		go: 'Ir',
	},
	errors: {
		notFound: 'Página não encontrada',
		missingReference: 'Esta página não está disponível. Confira a referência ou escolha outro capítulo.',
		version: 'Versão indisponível',
		book: 'Livro indisponível',
		chapter: 'Capítulo indisponível',
		verse: 'Versículo indisponível',
		retry: 'Não foi possível carregar o texto. Tente novamente em alguns minutos.',
	},
	reader: {
		publisherInfo: (title) => `Informações da editora de ${title}`,
		chooseBook: 'Escolha um livro para começar a ler.',
		selectChapter: 'Escolha um capítulo para ler.',
		previousChapter: 'Capítulo anterior',
		nextChapter: 'Próximo capítulo',
		readOnlineFree: 'Ler online grátis',
		readFullChapter: 'Ler o capítulo completo',
		compareTranslations: 'Comparar traduções',
		understand: (r) => `Entenda ${r}`,
		readStudy: (r) => `Ler o estudo de ${r}`,
		readCommentary: (r) => `Ver notas sobre ${r}`,
		studyBlurbWithCommentary:
			'Inclui roteiro versículo por versículo, palavras explicadas e perguntas frequentes.',
		studyBlurbBriefOnly:
			'Inclui roteiro versículo por versículo, palavras explicadas e perguntas frequentes em linguagem simples.',
	},
	onThisPage: 'Nesta página',
	jump: {
		fullText: 'Texto completo',
		outline: 'Roteiro',
		themes: 'Ideias principais',
		glossary: 'Palavras explicadas',
		keyVerses: 'Versículos-chave',
		caution: 'Leitura cuidadosa',
		questions: 'Perguntas',
		commentary: 'Comentário completo',
	},
	outline: (r) => `${r}: roteiro versículo por versículo`,
	themes: (r) => `${r}: as ideias principais`,
	glossary: (r) => `${r}: palavras explicadas de forma simples`,
	keyVerses: (r) => `${r}: versículos-chave`,
	caution: (r) => `${r}: como ler o texto com cuidado`,
	faqs: (r) => `${r}: perguntas frequentes`,
	relatedTopics: 'Temas relacionados',
	glossaryIntro:
		'Definições simples para palavras que podem ser novas para quem está começando a ler a Bíblia.',
	relatedTopicLink: (title) => `Versículos bíblicos sobre ${title.toLowerCase()}`,
	markdown: {
		scriptureNote:
			'_O texto bíblico não é reproduzido neste arquivo: as traduções oferecidas pelo BibleHearth são licenciadas por suas editoras e exigem que o aviso de direitos autorais apareça junto ao texto. Cada referência abaixo leva ao versículo no BibleHearth, onde a passagem e o aviso aparecem juntos._',
		source: 'Fonte',
		reviewed: 'Atualizado em',
		copyright:
			'Texto original © BibleHearth. As Escrituras licenciadas não estão incluídas neste arquivo.',
	},
	commentaries: (r) => `${r}: o que dizem os comentários`,
	readIn: (r) => `${r} em outras traduções:`,
	readInOther: (r) => `${r} em outras traduções:`,
	reviewedBy: (date) => `Resumo, roteiro e perguntas preparados pelo BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Estudo bíblico e capítulos`,
		description: (book, chapters) =>
			`${book}: ${chapters} ${chapters === 1 ? 'capítulo' : 'capítulos'}. Leia os estudos já escritos, com roteiro versículo por versículo, ideias principais e perguntas frequentes.`,
		lede: (book, chapters, written) =>
			`${book}: ${chapters} ${chapters === 1 ? 'capítulo' : 'capítulos'}.${
				written
					? ` ${written} ${written === 1 ? 'capítulo tem' : 'capítulos têm'} um estudo escrito por nós, em linguagem simples.`
					: ''
			}`,
		chaptersIn: (book) => `${book}: capítulos`,
		writtenNote: 'Os capítulos em destaque têm um estudo original do BibleHearth.',
		writtenIn: (book) => `${book}: estudos escritos`,
		schemaName: (book) => `${book}: estudo bíblico`,
	},
	psalmNumbering: (hebrew) => `Salmo ${hebrew} na numeração hebraica.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Parte do Salmo ${hebrew} na numeração hebraica (Septuaginta ${septuagint}).`,
};

const ES: Strings = {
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

const TABLES: Readonly<Record<string, Strings>> = {
	en: EN,
	pt: PT,
	es: ES,
	'es-es': ES,
	'pt-pt': PT,
};

export function strings(locale: Locale = DEFAULT_LOCALE): Strings {
	return TABLES[locale.code] ?? TABLES[DEFAULT_LOCALE.code]!;
}

export function stringsForLang(lang = 'en'): Strings {
	const code = lang.toLowerCase();
	return TABLES[code] ?? TABLES[code.split('-')[0] ?? 'en'] ?? EN;
}
