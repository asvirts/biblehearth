import { hasLocalizedArticles, type ArticleLanguage } from '../navigation';

/**
 * Fixed wording on topic, answer and verse pages. `subject` is a topic or
 * question as it reads inside a sentence, article included.
 *
 * The English provenance lines carry links to the About page, which exists only
 * in English, so those live in the views and the other languages use the plain
 * sentences here.
 */
export type ArticleCopy = {
	scriptureUnavailable: string;
	limits: string;
	faqs: (subject: string) => string;
	relatedTopics: string;
	topicKicker: string;
	versesAbout: (subject: string) => string;
	provenance: (date: string) => string;
	topic: {
		unavailable: string;
		headline: (subject: string) => string;
		seoTitle: (count: number, subject: string) => string;
		context: (subject: string) => string;
		studies: string;
		studiesIntro: string;
		studyKicker: string;
		sources: string;
	};
	answer: {
		unavailable: string;
		passage: (reference: string) => string;
		readIn: (reference: string, version: string) => string;
		verses: string;
		readings: (count: number) => string;
		readingsOf: (reference: string) => string;
		columns: readonly [reading: string, claim: string, passages: string];
		support: string;
		objection: string;
		held: string;
		bottomLine: string;
		limitsOf: (reference: string) => string;
		cited: string;
		keepReading: string;
		kicker: string;
		approach: string;
		/** Markdown twin only. */
		context: string;
	};
	verse: {
		meaning: string;
		compare: string;
		study: (reference: string) => string;
		sources: string;
		unavailable: string;
		retry: string;
		inVersions: (reference: string, count: number) => string;
		versionsIntro: (reference: string, count: number) => string;
		readIn: (reference: string, version: string) => string;
		aboutVersion: (version: string) => string;
		questions: string;
		appearsIn: string;
		/** Markdown twin only. */
		canonical: string;
	};
	/** Sections the localized hubs add for these pages. */
	hubs: { topics: string; answers: string; verses: string };
};

const en: ArticleCopy = {
	scriptureUnavailable: 'Scripture is temporarily unavailable',
	limits: 'Limits and common misreadings',
	faqs: (subject) => `Common questions about ${subject}`,
	relatedTopics: 'Related topics',
	topicKicker: 'Topic',
	versesAbout: (subject) => `Bible verses about ${subject}`,
	provenance: (date) => `Written and reviewed by BibleHearth, ${date}.`,
	topic: {
		unavailable:
			'The verses for this topic could not be loaded. The explanations below are still available.',
		headline: (subject) => `Bible Verses About ${subject}`,
		seoTitle: (count, subject) => `${count} Bible Verses About ${subject}, Grouped and Explained`,
		context: (subject) => `Reading ${subject} in context`,
		studies: 'Study these passages in context',
		studiesIntro: 'Explore the setting and meaning of chapters cited above.',
		studyKicker: 'Chapter study',
		sources:
			"Sources consulted include Nave's Topical Bible (1897) and Torrey's New Topical Textbook (1897), both public domain.",
	},
	answer: {
		unavailable:
			'The passages for this page could not be loaded. The explanations below are still available.',
		passage: (reference) => `The passage: ${reference}`,
		readIn: (reference, version) => `Read ${reference}${version ? ` in ${version}` : ''}`,
		verses: 'Compare translations:',
		readings: (count) => `The ${count} main readings, compared`,
		readingsOf: (reference) => `Readings of ${reference}`,
		columns: ['Reading', 'Core claim', 'Key passages'],
		support: 'What supports it',
		objection: 'The strongest objection',
		held: 'Held by:',
		bottomLine: 'Where the evidence leaves it',
		limitsOf: (reference) => `Limits and common misreadings of ${reference}`,
		cited: 'Every passage cited on this page',
		keepReading: 'Keep reading',
		kicker: 'Answer',
		approach:
			'This page presents the main readings of a disputed passage, along with the evidence and objections attached to each one. It is written as a non-denominational explainer.',
		context: 'Read it in context',
	},
	verse: {
		meaning: 'Meaning and context',
		compare: 'Compare translations',
		study: (reference) => `Read the full ${reference} study`,
		sources: 'Sources and further reading',
		unavailable: 'This verse is unavailable',
		retry: 'Scripture could not be loaded right now. Please try again shortly.',
		inVersions: (reference, count) => `${reference} in ${count} translations`,
		versionsIntro: (reference, count) =>
			`${reference} in ${count} English translations. Each links through to the full chapter for context.`,
		readIn: (reference, version) => `Read ${reference} in ${version}`,
		aboutVersion: (version) => `About the ${version}`,
		questions: 'Questions about this verse',
		appearsIn: 'This verse appears in',
		canonical: 'Compare translations on the canonical page',
	},
	hubs: { topics: 'Topics', answers: 'Answers', verses: 'Verse meanings and context' },
};

const es: ArticleCopy = {
	scriptureUnavailable: 'El texto bíblico no está disponible en este momento',
	limits: 'Límites y errores comunes de interpretación',
	faqs: (subject) => `Preguntas frecuentes sobre ${subject}`,
	relatedTopics: 'Temas relacionados',
	topicKicker: 'Tema',
	versesAbout: (subject) => `Versículos de la Biblia sobre ${subject}`,
	provenance: (date) => `Texto escrito y revisado por BibleHearth, ${date}.`,
	topic: {
		unavailable:
			'No se pudieron cargar los versículos de este tema. Las explicaciones siguen disponibles.',
		headline: (subject) => `Versículos de la Biblia sobre ${subject}`,
		seoTitle: (count, subject) => `${count} versículos de la Biblia sobre ${subject}`,
		context: (subject) => `Cómo leer en contexto los versículos sobre ${subject}`,
		studies: 'Estudia estos pasajes en su contexto',
		studiesIntro: 'Conoce el contexto y el significado de los capítulos citados en esta página.',
		studyKicker: 'Estudio del capítulo',
		sources:
			'Entre las fuentes consultadas están Nave’s Topical Bible (1897) y Torrey’s New Topical Textbook (1897), ambas de dominio público.',
	},
	answer: {
		unavailable:
			'No se pudieron cargar los pasajes de esta página. Las explicaciones siguen disponibles.',
		passage: (reference) => `El pasaje: ${reference}`,
		readIn: (reference, version) => `Leer ${reference}${version ? ` en ${version}` : ''}`,
		verses: 'Versículo por versículo:',
		readings: (count) => `Comparación de las ${count} interpretaciones principales`,
		readingsOf: (reference) => `Interpretaciones de ${reference}`,
		columns: ['Interpretación', 'Idea central', 'Pasajes clave'],
		support: 'Qué la respalda',
		objection: 'La objeción más fuerte',
		held: 'Quiénes la sostienen:',
		bottomLine: 'A dónde llevan las evidencias',
		limitsOf: (reference) => `Límites y errores comunes al interpretar ${reference}`,
		cited: 'Todos los pasajes citados en esta página',
		keepReading: 'Sigue leyendo',
		kicker: 'Respuesta',
		approach:
			'Esta página presenta las principales interpretaciones de un tema debatido, con las evidencias y objeciones de cada una. No representa a ninguna denominación.',
		context: 'Léelo en su contexto',
	},
	verse: {
		meaning: 'Significado y contexto',
		compare: 'Comparar traducciones',
		study: (reference) => `Leer el estudio completo de ${reference}`,
		sources: 'Fuentes y lecturas recomendadas',
		unavailable: 'Este versículo no está disponible',
		retry: 'No se pudo cargar el texto bíblico. Vuelve a intentarlo en unos minutos.',
		inVersions: (reference, count) =>
			`${reference} en ${count} ${count === 1 ? 'traducción' : 'traducciones'}`,
		versionsIntro: (reference, count) =>
			`${reference} en ${count} ${count === 1 ? 'traducción' : 'traducciones'} al español. Cada una enlaza con el capítulo completo para que leas el contexto.`,
		readIn: (reference, version) => `Leer ${reference} en ${version}`,
		aboutVersion: (version) => `Acerca de ${version}`,
		questions: 'Preguntas sobre este versículo',
		appearsIn: 'Este versículo aparece en',
		canonical: 'Compara las traducciones en la página original',
	},
	hubs: {
		topics: 'Versículos por tema',
		answers: 'Preguntas difíciles',
		verses: 'Versículos explicados',
	},
};

const pt: ArticleCopy = {
	scriptureUnavailable: 'O texto bíblico não está disponível no momento',
	limits: 'Limites e erros comuns de interpretação',
	faqs: (subject) => `Perguntas frequentes sobre ${subject}`,
	relatedTopics: 'Temas relacionados',
	topicKicker: 'Tema',
	versesAbout: (subject) => `Versículos da Bíblia sobre ${subject}`,
	provenance: (date) => `Texto escrito e revisado pelo BibleHearth, ${date}.`,
	topic: {
		unavailable:
			'Não foi possível carregar os versículos deste tema. As explicações continuam disponíveis.',
		headline: (subject) => `Versículos da Bíblia sobre ${subject}`,
		seoTitle: (count, subject) => `${count} versículos da Bíblia sobre ${subject}`,
		context: (subject) => `Como ler em contexto os versículos sobre ${subject}`,
		studies: 'Estude essas passagens no contexto',
		studiesIntro: 'Conheça o contexto e o significado dos capítulos citados nesta página.',
		studyKicker: 'Estudo do capítulo',
		sources:
			'Entre as fontes consultadas estão Nave’s Topical Bible (1897) e Torrey’s New Topical Textbook (1897), ambas em domínio público.',
	},
	answer: {
		unavailable:
			'Não foi possível carregar as passagens desta página. As explicações continuam disponíveis.',
		passage: (reference) => `A passagem: ${reference}`,
		readIn: (reference, version) => `Ler ${reference}${version ? ` na ${version}` : ''}`,
		verses: 'Versículo por versículo:',
		readings: (count) => `Comparação das ${count} principais interpretações`,
		readingsOf: (reference) => `Interpretações de ${reference}`,
		columns: ['Interpretação', 'Ideia central', 'Passagens principais'],
		support: 'O que a sustenta',
		objection: 'A objeção mais forte',
		held: 'Quem a defende:',
		bottomLine: 'Para onde as evidências apontam',
		limitsOf: (reference) => `Limites e erros comuns ao interpretar ${reference}`,
		cited: 'Todas as passagens citadas nesta página',
		keepReading: 'Continue lendo',
		kicker: 'Resposta',
		approach:
			'Esta página apresenta as principais interpretações de um tema debatido, com as evidências e objeções de cada uma. Ela não representa nenhuma denominação.',
		context: 'Leia no contexto',
	},
	verse: {
		meaning: 'Significado e contexto',
		compare: 'Comparar traduções',
		study: (reference) => `Ler o estudo completo de ${reference}`,
		sources: 'Fontes e leituras recomendadas',
		unavailable: 'Este versículo não está disponível',
		retry: 'Não foi possível carregar o texto bíblico. Tente novamente em alguns minutos.',
		inVersions: (reference, count) =>
			`${reference} em ${count} ${count === 1 ? 'tradução' : 'traduções'}`,
		versionsIntro: (reference, count) =>
			`${reference} em ${count} ${count === 1 ? 'tradução' : 'traduções'} para o português. Cada uma leva ao capítulo completo, para você ler o contexto.`,
		readIn: (reference, version) => `Ler ${reference} na ${version}`,
		aboutVersion: (version) => `Sobre a ${version}`,
		questions: 'Perguntas sobre este versículo',
		appearsIn: 'Este versículo aparece em',
		canonical: 'Compare as traduções na página original',
	},
	hubs: {
		topics: 'Versículos por tema',
		answers: 'Perguntas difíceis',
		verses: 'Versículos explicados',
	},
};

const COPY: Readonly<Record<'en' | ArticleLanguage, ArticleCopy>> = { en, es, pt };

export function articleCopy(lang: string): ArticleCopy {
	return hasLocalizedArticles(lang) ? COPY[lang] : COPY.en;
}
