# Writing in other languages

Each language shows one Bible, and a study explains *that* text. Read the chapter
in it before writing. A sentence in the English study about an English word has
to be rebuilt on the word this Bible uses, credited to another named
translation, or dropped.

The rules below cover what differs by language. Everything in
[editorial-voice.md](editorial-voice.md) applies to all of them.

## Shared conventions

- File names, `usfm`, `relatedTopics`, `related`, group and view `id`s stay as in
  English. The folder is the language.
- `usfm` uses the Hebrew psalm number (`PSA.91`) in every language, with the
  *verse* numbers of the Bible that language shows.
- References print with a colon in every language: "Jean 3:16", "Иоанна 3:16".
- `localeChapterReference()` gives the reference a title starts with, and
  `chapterStudyPath()` the link.
- `entity.sameAs` points to Wikidata and to that language's Wikipedia.
- Where a Bible prints two verses as one, refer to the pair. An outline section
  or `keyVerses` entry cannot start at the second number.
- Quote another translation only when the wording is certain, and name it.
- Spanish and Portuguese topics set `inSentence`, and answers set `faqSubject`:
  the subject as it reads after "sobre", article included ("la ansiedad").
- Crisis advice names local numbers or findahelpline.com, never only a US line.

## By language

| | Bible shown | Address | Quotation marks | Psalm and verse numbers |
|---|---|---|---|---|
| es | Nueva Versión Internacional | tú | "…" | as in English |
| pt | Nova Versão Internacional | você | "…" | as in English |
| fr | La Bible du Semeur | vous | « … », no-break spaces | headings count: Psalms 34 and 46 +1, 51 +2 |
| ru | Новый русский перевод | вы | «…», inner „…“ | Greek psalm numbers (91 is 90); headings count: English 34 and 46 +1, 51 +2 |
| ro | Noua Traducere Românească | tu | „…”, inner «…» | page shows the Greek psalm number, the Bible text the Hebrew one: print both, "Psalmul 90 (91)" |
| id | Terjemahan Sederhana Indonesia | Anda | “…” | many merged verses; Jeremiah 29 is not in the text we receive |
| it | Diodati, 1885 edition | tu | «…» | as in English |
| de | Hoffnung für alle | du | „…“ | headings count: 34 and 46 +1, 51 +2; a few merged verses |
| pl | Uwspółcześniona Biblia gdańska | informal, no gendered past forms | „…” | as in English |

- **French.** Many readers know Louis Segond. God's name is « l’Éternel ».
- **Russian.** Many readers know the Synodal text, and search for a psalm by its
  Church Slavonic opening («Живый в помощи»). Pronouns for God are capitalized. No
  "ё", except "всё" where it could be read as "все".
- **Romanian.** Comma-below letters (ș, ț). The Orthodox Bible numbers psalms like
  the page; Cornilescu numbers them like the text shown.
- **Indonesian.** This Bible explains more than it translates word for word, so
  check every claim about wording. A chapter is "pasal", but a psalm is "mazmur".
- **Italian.** The text is old ("perciocchè", "Iddio"). Quote briefly, then say it
  in today's Italian, and put its lost words in the glossary.
- **German.** Genesis is "1. Mose". This Bible is a free translation, so check
  every claim about wording.
- **Polish.** Keep PAN inside quotations, write "Pan" in prose. The Biblia
  Tysiąclecia counts headings, so its Psalm 51:12 is 51:10 here.

## Review

Nobody fluent has reviewed these pages. The About page says so. Keep that
sentence true: change it when a language has been read by a native speaker.
