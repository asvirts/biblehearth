import type { Strings } from '../strings';
import type { FooterCopy, HubCopy } from './types';

export const strings: Strings = {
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
	textMissing: 'A tradução que exibimos ainda não inclui este livro.',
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

export const hubs: HubCopy = {
	'/': [
		'Leia e entenda a Bíblia em português',
		'Escolha uma versão da Bíblia para ler ou comece com um estudo. Cada estudo traz um roteiro de leitura, palavras explicadas e perguntas sobre o texto.',
	],
	'/study': [
		'Estudos bíblicos por capítulo',
		'Escolha um livro ou vá direto ao capítulo. Acompanhe o texto versículo por versículo e veja como as ideias se ligam do começo ao fim.',
	],
	'/topics': [
		'Estudos bíblicos por tema',
		'Que assunto você quer conhecer melhor? Escolha um tema para encontrar os capítulos que tratam dele e ler cada passagem em seu contexto.',
	],
	'/answers': [
		'Perguntas e respostas sobre a Bíblia',
		'Escolha uma pergunta para ir direto à resposta no estudo do capítulo. Ali você também pode ler a passagem completa.',
	],
	'/versions': [
		'Versões da Bíblia em português',
		'Escolha uma versão da Bíblia em português. Depois, selecione o livro e o capítulo que deseja ler.',
	],
	chapters: 'Estudos por capítulo',
	start: 'Por onde começar?',
	versionsUnavailable: 'Não foi possível carregar as versões. Tente novamente em alguns minutos.',
};

export const footer: FooterCopy = {
	aria: 'Rodapé',
	read: 'Ler',
	versions: 'Versões da Bíblia',
	votd: 'Versículo do dia',
	studies: 'Estudos por capítulo',
	languages: 'Idiomas',
	topics: 'Temas',
	allTopics: 'Todos os temas',
	answers: 'Respostas',
	allAnswers: 'Todas as perguntas',
	site: 'Este site (em inglês)',
	about: 'Sobre o BibleHearth',
	contact: 'Contato',
	attributions: 'Atribuições',
	privacy: 'Privacidade',
	licensing: [
		'O BibleHearth exibe Escrituras licenciadas pela Plataforma YouVersion junto com o aviso de direitos autorais exigido por cada editora. Veja',
		'atribuições e licenças (em inglês)',
	],
};
