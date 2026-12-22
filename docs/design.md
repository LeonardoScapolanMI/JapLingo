# JapLingo: Design Document

> 🚧 **Working draft.** This is a living document. Every section is open to revision as the project evolves.

## Vision

JapLingo is a personal Japanese learning app, built by me, for me. Its core purpose: **a place to review the vocabulary and kanji I've collected, based on my own progress.** I add what I encounter in my studies; the app brings it back to me for review. It is a review tool shaped by my collection, not a course with a fixed curriculum.

## Goals

- **Capture anything, fast**: adding a word or kanji I just encountered must take seconds, not minutes
- **Nothing gets forgotten**: everything in my collection comes back for review regularly
- **My data stays mine**: export and import at any time, no lock-in, plain portable formats
- **Frictionless daily use**: short, simple review sessions I actually keep coming back to

## Non-Goals

- Single-user app: no accounts, authentication, or multi-user features
- Not a course or curriculum app: no lessons to unlock, no fixed learning path
- Not a dictionary or translation tool
- No bundled decks or curriculum: the app starts empty and grows with the user, with only a few curated starter lists importable from Settings (see Default Wordlists)
- No social features (friends, leaderboards)
- Kana and grammar support are **planned for later**, deliberately out of the first version

## Platform

**Progressive Web App (PWA).** Runs in the browser; on iPhone it's installed via Safari's *Add to Home Screen* and behaves like a native app, with no App Store, no Apple developer account, and no fees. The same app works on any desktop or Android browser.

- Hosted as a static site on free hosting (e.g., GitHub Pages)
- **Local-first data**: the collection lives in the browser's storage (IndexedDB), which works offline, stays private, and requires no backend
- Export/import doubles as the backup and device-migration path
- A sync backend for multi-device use is a future option, not a first-version concern

## Tech Stack

| Piece | Choice |
|---|---|
| UI framework | React |
| Language | TypeScript |
| Build tool | Vite |
| Local database | Dexie.js (on IndexedDB) |
| Localization | i18next (react-i18next) |
| Kana/romaji conversion | WanaKana |
| PWA support | vite-plugin-pwa |
| Styling | Plain CSS, Tailwind as a possible later upgrade |
| Hosting | GitHub Pages |

## Features

Priorities: **Must** = needed for the first usable version · **Should** = soon after · **Could** = nice to have · **Later** = planned, once the core is solid.

### Vocabulary Management (*Must*)

Add, edit, delete, and browse vocabulary. Entries are created by the user as they encounter words in their studies (textbooks, media, reading...). The collection starts empty; it is the user's personal material.

An entry contains:

- **Word**: the spelling as written in Japanese (kanji and/or kana)
- **Reading**: the pronunciation in hiragana, required only when the word contains kanji
- **Romaji**: the pronunciation written in Latin letters, generated automatically from the kana (via WanaKana) and editable by hand
- **Translations**: the meaning in each configured translation language (see Translation Language Settings); only the primary is required at insertion
- **Examples**: one or more usage examples; each is a Japanese sentence with a translation in each configured translation language (same rule as word translations: primary required, the rest optional)
- **Tags**: free-form labels for grouping and filtering (e.g., a word could carry the tags name, food, and object)
- **Notes**: a free-form field where anything can be written (mnemonics, context, doubts, reminders); optional, shown in the entry form only, not in the collection list

The collection view lists all words and supports filtering by tag.

### Translation Language Settings (*Must*)

Translation languages are configured independently of the UI language. The user maintains a list of languages to keep translations in, with one marked as primary.

- Adding a word: translations can be entered for any configured language; only the primary is required
- Adding a language later: existing words simply lack that translation until it is filled in by editing the word
- Switching the primary: words without a translation in the new primary fall back to showing the translations that do exist
- Initially, Italian (primary) and English are the configured languages

### Vocabulary Review (*Must*)

Review sessions over the vocabulary collection. First version keeps ordering deliberately simple: **least-recently-reviewed first**, so every item cycles back fairly. Spaced repetition arrives later as its own upgrade (see Smart Scheduling below).

### Kanji Management & Review (*Must*)

The same mechanics as vocabulary, applied to kanji: add kanji entries (meaning, readings), review them in sessions.

### Export / Import (*Must*)

The data can be exported and imported at any time: data portability, backup, and the path for moving to another device (data is local-first, per browser).

- Format: a single JSON file, `japlingo-backup-YYYY-MM-DD.json`, stamped with a format version
- Scope: a full snapshot of vocabulary, kanji, and settings
- Import modes:
  - **Merge**: adds only entries that do not exist yet (vocabulary matched by word + reading, kanji by character); imported entries get fresh IDs; current settings are kept
  - **Replace**: wipes all current data and restores the backup exactly, settings included, behind a confirmation prompt
- A bare word list is also accepted on import: a JSON array in the same shape as the backup's `vocab` portion, where only `word` is required and missing fields are defaulted
  - **Merge**: same duplicate rules as a backup
  - **Replace**: replaces only the vocabulary; kanji and settings are kept, behind a confirmation prompt
- Automatic backup: tested on iPhone and rejected. A download on the first open of the day works, but iOS shows a system popup for every download, which is too intrusive for daily use. Export and import stay manual.

### Default Wordlists (*Should*)

A few curated starter lists live in the repository under `public/wordlists` and ship with the app; the PWA precaches them so they are available offline. They can be imported from Settings at any time: importing merges the words into the collection with the same duplicate rules as a word-list import (matched by word + reading), so re-importing after edits is safe and never overwrites the user's own entries.

To add a list: drop a JSON file (a bare word list) in `public/wordlists`, register it in `src/db/wordlists.ts`, and add its localized name to the i18n resources.

### Localization (*Must*)

The UI is available in both English and Italian, switchable in-app. All interface strings go through a localization (i18n) module from the start; no hardcoded text.

### Smart Scheduling (SRS) (*Should*)

Spaced repetition: items answered correctly come back later, failed items return sooner. Grows out of the simple first-version scheduling.

### Progress Stats (*Should*)

Simple visibility into the collection: total items, items reviewed, session history.

### Kana Practice (*Later*)

Drills for hiragana and katakana. Planned, but after vocabulary and kanji are solid.

### Grammar Lessons & Quizzes (*Later*)

Short grammar points with practice quizzes. Planned for a later phase.

## Open Questions

- What fields make up a kanji entry?

## Future Ideas

- Sync between devices (small backend)
- Anki deck import
- CSV export (spreadsheet-friendly)
- Example sentences with a furigana toggle
- Listening practice with audio
- Typing practice with a Japanese IME
