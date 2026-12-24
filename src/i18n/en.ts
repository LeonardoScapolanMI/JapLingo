export default {
  nav: {
    review: 'Review',
    collection: 'Collection',
    settings: 'Settings',
  },
  review: {
    title: 'Review',
    empty: 'Review sessions will live here.',
  },
  collection: {
    title: 'Collection',
    empty: 'Your vocabulary and kanji will live here.',
    addWord: 'Add word',
    all: 'All',
    noMatches: 'No words match the selected filters.',
  },
  form: {
    addTitle: 'Add word',
    editTitle: 'Edit word',
    word: 'Word',
    reading: 'Reading (hiragana)',
    romaji: 'Romaji',
    translation: 'Translation ({{language}})',
    examples: 'Examples',
    noExamples: 'No examples yet.',
    exampleSentence: 'Japanese sentence',
    addExample: 'Add example',
    removeExample: 'Remove example',
    tags: 'Tags (comma-separated)',
    notes: 'Notes',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteConfirm: 'Delete this word?',
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    translationLanguages: 'Translation languages',
    primary: 'Primary',
    makePrimary: 'Set as primary',
    addLanguage: 'Add language',
    remove: 'Remove',
    data: 'Data',
    export: 'Export backup',
    importMerge: 'Import (merge)',
    importReplace: 'Import (replace)',
    replaceConfirm:
      'This replaces ALL current words, kanji and settings with the backup. Continue?',
    replaceWordsConfirm:
      'This replaces ALL current words with the imported list. Kanji and settings are kept. Continue?',
    importResult: '{{added}} words added, {{skipped}} skipped as duplicates.',
    importError: 'Could not import the file. It must be a JapLingo backup or a list of words.',
    defaultWordlists: 'Default wordlists',
    defaultWordlistsHint:
      'Starter lists bundled with the app. Importing adds only the words you do not have yet.',
    importWordlist: 'Import',
    wordlistImportResult: '{{list}}: {{added}} words added, {{skipped}} skipped as duplicates.',
    wordlistImportError: 'Could not import the default wordlist.',
  },
  wordlists: {
    days: {
      name: 'Days of the week',
    },
    numbers: {
      name: 'Numbers & counters',
    },
    time: {
      name: 'Time & dates',
    },
    basics: {
      name: 'Basics & greetings',
    },
    school: {
      name: 'School & work',
    },
    verbs: {
      name: 'Verbs',
    },
    adjectives: {
      name: 'Adjectives',
    },
    people: {
      name: 'People & family',
    },
    places: {
      name: 'Places & transport',
    },
    countries: {
      name: 'Countries & languages',
    },
    hobbies: {
      name: 'Hobbies & sports',
    },
    food: {
      name: 'Food',
    },
    objects: {
      name: 'Objects & clothes',
    },
  },
} as const
