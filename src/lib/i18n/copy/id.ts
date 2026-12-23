import type { Strings } from '../strings';
import type { FooterCopy, HubCopy } from './types';

export const strings: Strings = {
	home: 'Beranda',
	studyHub: 'Pendalaman Alkitab',
	skipToContent: 'Langsung ke isi',
	ogImageAlt: 'BibleHearth — baca dan pahami Alkitab secara online',
	nav: {
		primary: 'Navigasi utama',
		languages: 'Bahasa',
		backHome: 'Kembali ke BibleHearth',
		chooseVersion: 'Pilih terjemahan Alkitab',
		continueStudy: 'Lanjutkan membaca',
		aboutStudy: 'Tentang penjelasan ini',
		study: 'Pendalaman',
		topics: 'Topik',
		answers: 'Jawaban',
		versions: 'Terjemahan',
		breadcrumb: 'Jejak navigasi',
		pager: 'Navigasi pasal',
	},
	testaments: {
		old: 'Perjanjian Lama',
		new: 'Perjanjian Baru',
		deuterocanon: 'Deuterokanonika',
	},
	toolbar: { version: 'Terjemahan', book: 'Kitab', chapter: 'Pasal', go: 'Buka' },
	errors: {
		notFound: 'Halaman tidak ditemukan',
		missingReference:
			'Halaman ini tidak tersedia. Periksa kembali ayatnya atau pilih pasal lain.',
		version: 'Terjemahan tidak tersedia',
		book: 'Kitab tidak tersedia',
		chapter: 'Pasal tidak tersedia',
		verse: 'Ayat tidak tersedia',
		retry: 'Teks tidak dapat dimuat. Silakan coba lagi beberapa menit lagi.',
	},
	reader: {
		publisherInfo: (title) => `Informasi penerbit: ${title}`,
		chooseBook: 'Pilih kitab untuk mulai membaca.',
		selectChapter: 'Pilih pasal yang ingin dibaca.',
		previousChapter: 'Pasal sebelumnya',
		nextChapter: 'Pasal berikutnya',
		readOnlineFree: 'Baca online gratis',
		readFullChapter: 'Baca seluruh pasal',
		compareTranslations: 'Bandingkan terjemahan',
		understand: (r) => `Memahami ${r}`,
		readStudy: (r) => `Baca penjelasan ${r}`,
		readCommentary: (r) => `Lihat catatan ${r}`,
		studyBlurbWithCommentary:
			'Berisi garis besar ayat demi ayat, penjelasan kata-kata sulit, dan pertanyaan yang sering diajukan.',
		studyBlurbBriefOnly:
			'Berisi garis besar ayat demi ayat, penjelasan kata-kata sulit, dan jawaban atas pertanyaan yang sering diajukan, dalam bahasa sederhana.',
	},
	onThisPage: 'Di halaman ini',
	jump: {
		fullText: 'Teks lengkap',
		outline: 'Garis besar',
		themes: 'Gagasan utama',
		glossary: 'Arti kata',
		keyVerses: 'Ayat kunci',
		caution: 'Baca dengan cermat',
		questions: 'Pertanyaan',
		commentary: 'Tafsiran lengkap',
	},
	outline: (r) => `${r}: garis besar ayat demi ayat`,
	themes: (r) => `${r}: gagasan utama`,
	glossary: (r) => `${r}: arti kata dalam bahasa sederhana`,
	keyVerses: (r) => `${r}: ayat-ayat kunci`,
	caution: (r) => `${r}: hal yang sering disalahpahami`,
	faqs: (r) => `${r}: pertanyaan yang sering diajukan`,
	relatedTopics: 'Topik terkait',
	glossaryIntro:
		'Penjelasan sederhana untuk kata-kata yang mungkin baru bagi Anda yang mulai membaca Alkitab.',
	relatedTopicLink: (title) => `Ayat Alkitab tentang ${title.toLowerCase()}`,
	textMissing: 'Terjemahan yang kami tampilkan belum memuat kitab ini.',
	markdown: {
		scriptureNote:
			'_Teks Alkitab tidak dimuat dalam berkas ini: terjemahan di BibleHearth digunakan dengan lisensi dari penerbitnya, dan pemberitahuan hak cipta harus tampil di samping teks. Setiap ayat di bawah ini mengarah ke BibleHearth, tempat teks dan pemberitahuannya tampil bersama._',
		source: 'Sumber',
		reviewed: 'Diperbarui',
		copyright:
			'Tulisan asli © BibleHearth. Teks Alkitab berlisensi tidak termasuk dalam berkas ini.',
	},
	commentaries: (r) => `${r}: kata para penafsir`,
	readIn: (r) => `${r} dalam terjemahan lain:`,
	readInOther: (r) => `${r} dalam terjemahan lain:`,
	reviewedBy: (date) => `Ringkasan, garis besar, dan pertanyaan disusun oleh BibleHearth, ${date}.`,
	book: {
		title: (book) => `${book} | Pendalaman Alkitab per pasal`,
		description: (book, n) =>
			`${book}: ${n} pasal. Baca penjelasan yang sudah terbit, lengkap dengan garis besar ayat demi ayat, gagasan utama, dan pertanyaan yang sering diajukan.`,
		lede: (book, n, written) =>
			`${book}: ${n} pasal.${
				written
					? ` ${written} pasal memiliki penjelasan dari BibleHearth dalam bahasa sederhana.`
					: ''
			}`,
		chaptersIn: (book) => `${book}: daftar pasal`,
		writtenNote: 'Pasal yang ditandai memiliki penjelasan asli dari BibleHearth.',
		writtenIn: (book) => `${book}: penjelasan yang sudah terbit`,
		schemaName: (book) => `${book}: pendalaman Alkitab`,
	},
	psalmNumbering: (hebrew) => `Mazmur ${hebrew} menurut penomoran Ibrani.`,
	psalmNumberingShared: (hebrew, septuagint) =>
		`Bagian dari Mazmur ${hebrew} menurut penomoran Ibrani (Septuaginta ${septuagint}).`,
};

export const hubs: HubCopy = {
	'/': [
		'Baca dan pahami Alkitab dalam bahasa Indonesia',
		'Pilih terjemahan Alkitab untuk dibaca atau mulai dari penjelasan sebuah pasal. Setiap penjelasan berisi garis besar, arti kata, dan jawaban atas pertanyaan tentang teksnya.',
	],
	'/study': [
		'Penjelasan Alkitab per pasal',
		'Pilih kitab atau langsung buka pasalnya. Ikuti teks ayat demi ayat dan lihat bagaimana gagasannya terhubung dari awal sampai akhir.',
	],
	'/topics': [
		'Alkitab menurut topik',
		'Topik apa yang ingin Anda pelajari? Pilih satu untuk menemukan pasal yang membahasnya dan membaca setiap bagian dalam konteksnya.',
	],
	'/answers': [
		'Tanya jawab tentang Alkitab',
		'Pilih pertanyaan untuk langsung menuju jawabannya di penjelasan pasal. Di sana Anda juga dapat membaca seluruh bagiannya.',
	],
	'/versions': [
		'Terjemahan Alkitab bahasa Indonesia',
		'Pilih terjemahan Alkitab bahasa Indonesia. Setelah itu, pilih kitab dan pasal yang ingin Anda baca.',
	],
	chapters: 'Penjelasan per pasal',
	start: 'Mulai dari mana?',
	versionsUnavailable: 'Daftar terjemahan tidak dapat dimuat. Silakan coba lagi beberapa menit lagi.',
};

export const footer: FooterCopy = {
	aria: 'Bagian bawah halaman',
	read: 'Baca',
	versions: 'Terjemahan Alkitab',
	votd: 'Ayat hari ini',
	studies: 'Penjelasan per pasal',
	languages: 'Bahasa',
	topics: 'Topik',
	allTopics: 'Semua topik',
	answers: 'Jawaban',
	allAnswers: 'Semua pertanyaan',
	site: 'Situs ini (dalam bahasa Inggris)',
	about: 'Tentang BibleHearth',
	contact: 'Kontak',
	attributions: 'Sumber dan lisensi',
	privacy: 'Privasi',
	licensing: [
		'BibleHearth menampilkan teks Alkitab berlisensi dari Platform YouVersion beserta pemberitahuan hak cipta setiap penerbit. Lihat',
		'sumber dan lisensi (dalam bahasa Inggris)',
	],
};
