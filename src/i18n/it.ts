export default {
  nav: {
    review: 'Ripasso',
    collection: 'Collezione',
    settings: 'Impostazioni',
  },
  review: {
    title: 'Ripasso',
    empty: 'Le sessioni di ripasso saranno qui.',
  },
  collection: {
    title: 'Collezione',
    empty: 'Il tuo vocabolario e i tuoi kanji saranno qui.',
    addWord: 'Aggiungi parola',
    all: 'Tutte',
    noMatches: 'Nessuna parola corrisponde ai filtri selezionati.',
  },
  form: {
    addTitle: 'Aggiungi parola',
    editTitle: 'Modifica parola',
    word: 'Parola',
    reading: 'Lettura (hiragana)',
    romaji: 'Romaji',
    translation: 'Traduzione ({{language}})',
    examples: 'Esempi',
    noExamples: 'Nessun esempio.',
    exampleSentence: 'Frase giapponese',
    addExample: 'Aggiungi esempio',
    removeExample: 'Rimuovi esempio',
    tags: 'Tag (separati da virgola)',
    notes: 'Note',
    save: 'Salva',
    cancel: 'Annulla',
    delete: 'Elimina',
    deleteConfirm: 'Eliminare questa parola?',
  },
  settings: {
    title: 'Impostazioni',
    language: 'Lingua',
    translationLanguages: 'Lingue di traduzione',
    primary: 'Primaria',
    makePrimary: 'Imposta come primaria',
    addLanguage: 'Aggiungi lingua',
    remove: 'Rimuovi',
    data: 'Dati',
    export: 'Esporta backup',
    importMerge: 'Importa (unisci)',
    importReplace: 'Importa (sostituisci)',
    replaceConfirm:
      'Verranno sostituite TUTTE le parole, i kanji e le impostazioni con il backup. Continuare?',
    replaceWordsConfirm:
      'Verranno sostituite TUTTE le parole con la lista importata. Kanji e impostazioni restano invariati. Continuare?',
    importResult: '{{added}} parole aggiunte, {{skipped}} saltate come duplicati.',
    importError: 'Impossibile importare il file. Deve essere un backup di JapLingo o una lista di parole.',
    defaultWordlists: 'Liste predefinite',
    defaultWordlistsHint:
      'Liste iniziali incluse nell\'app. L\'importazione aggiunge solo le parole che non hai già.',
    importWordlist: 'Importa',
    wordlistImportResult: '{{list}}: {{added}} parole aggiunte, {{skipped}} saltate come duplicati.',
    wordlistImportError: 'Impossibile importare la lista predefinita.',
  },
  wordlists: {
    days: {
      name: 'Giorni della settimana',
    },
    numbers: {
      name: 'Numeri e contatori',
    },
    time: {
      name: 'Tempo e date',
    },
    basics: {
      name: 'Basi e saluti',
    },
    school: {
      name: 'Scuola e lavoro',
    },
    verbs: {
      name: 'Verbi',
    },
    adjectives: {
      name: 'Aggettivi',
    },
    people: {
      name: 'Persone e famiglia',
    },
    places: {
      name: 'Luoghi e trasporti',
    },
    countries: {
      name: 'Paesi e lingue',
    },
    hobbies: {
      name: 'Passatempi e sport',
    },
    food: {
      name: 'Cibo',
    },
    objects: {
      name: 'Oggetti e vestiti',
    },
  },
} as const
