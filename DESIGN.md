# Dictionary Mobile App — Design Document

## 1. Overview

Cross-platform React Native (Expo) dictionary app that consumes the [Free Dictionary API](https://dictionaryapi.dev/) to let users search English words, view definitions, hear pronunciations, and revisit past searches via drawer navigation.

## 2. Application Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        App.tsx                              │
│              (Providers + Root Navigator)                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                   Drawer Navigator                          │
│  ┌─────────────────────┐  ┌──────────────────────────────┐  │
│  │  Custom Drawer      │  │      Stack Navigator         │  │
│  │  (Search History)   │  │  ┌──────────┐ ┌───────────┐ │  │
│  │                     │  │  │ Search   │ │ Word Detail│ │  │
│  │  AsyncStorage ◄─────┼──┼──│ Screen   │ │ Screen    │ │  │
│  └─────────────────────┘  │  └────┬─────┘ └─────┬─────┘ │  │
│                           └───────┼─────────────┼────────┘  │
└───────────────────────────────────┼─────────────┼─────────────┘
                                    │             │
                    ┌───────────────▼─────────────▼───────────┐
                    │         DictionaryContext                 │
                    │  (state, history, search orchestration)   │
                    └───────────────┬───────────────────────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              │                     │                     │
    ┌─────────▼─────────┐ ┌────────▼────────┐ ┌────────▼────────┐
    │  dictionaryApi    │ │  historyStorage │ │  useAudioPlayer │
    │  (axios HTTP)     │ │  (AsyncStorage) │ │  (expo-av)      │
    └─────────┬─────────┘ └─────────────────┘ └─────────────────┘
              │
    ┌─────────▼─────────────────────────────────────────────┐
    │     Free Dictionary API (External)                    │
    │     GET /api/v2/entries/en/{word}                     │
    └───────────────────────────────────────────────────────┘
```

### Layer Responsibilities

| Layer | Responsibility |
|-------|----------------|
| **Screens** | UI presentation, user input, navigation triggers |
| **Context** | Shared app state (word data, loading, errors, history) |
| **Services** | HTTP requests (axios), local persistence (AsyncStorage) |
| **Hooks** | Reusable logic (audio play/pause/stop) |
| **Components** | Reusable UI blocks (search bar, meaning cards, errors) |

## 3. Data Flow Diagram

```
User enters word → SearchScreen validates input (non-empty)
        │
        ▼
DictionaryContext.searchWord(word)
        │
        ├── Set loading = true, clear error
        │
        ▼
dictionaryApi.fetchWordDefinition(word)
        │
        ├── axios GET → https://api.dictionaryapi.dev/api/v2/entries/en/{word}
        │
        ├── Success (200) ──► Parse JSON → Store entries in context
        │                              │
        │                              ├── Add word to search history (deduplicated)
        │                              └── Navigate to WordDetailScreen
        │
        ├── Not Found (404) ──► Show "Word not found" message
        │
        ├── Network Error ──► Show connectivity message + Retry button
        │
        └── Other Error ──► Show generic error + Retry button
        │
        ▼
WordDetailScreen renders:
  - Word title, phonetics, audio buttons
  - Parts of speech → definitions → examples

Drawer tap on history item → searchWord(word) → refresh WordDetailScreen
```

## 4. API Endpoints

### External API (Free Dictionary API)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `https://api.dictionaryapi.dev/api/v2/entries/en/{word}` | Fetch definitions, phonetics, meanings, and audio for an English word |

**Success Response (200):** Array of entry objects with `word`, `phonetics`, `meanings`, etc.

**Error Response (404):**
```json
{
  "title": "No Definitions Found",
  "message": "Sorry pal, we couldn't find definitions for the word you were looking for.",
  "resolution": "You can try again later, or search the web instead."
}
```

### Internal Services (App-side)

| Service | Function | Purpose |
|---------|----------|---------|
| `fetchWordDefinition(word)` | `dictionaryApi.ts` | HTTP GET via axios with error normalization |
| `loadSearchHistory()` | `historyStorage.ts` | Read persisted history from AsyncStorage |
| `saveSearchHistory(history)` | `historyStorage.ts` | Persist history to AsyncStorage |

## 5. Pages / Screens

| Screen | Route | Purpose |
|--------|-------|---------|
| **Search Screen** | `Search` | Text input, search button, input validation, loading indicator |
| **Word Detail Screen** | `WordDetail` | Word, phonetics, audio, parts of speech, definitions, examples |
| **Drawer Menu** | (overlay) | Search history list, tap-to-search, empty state |

## 6. Key Data Models

```typescript
DictionaryEntry {
  word: string
  phonetics: { text?, audio? }[]
  meanings: {
    partOfSpeech: string
    definitions: { definition, example?, synonyms[], antonyms[] }[]
  }[]
}
```

## 7. Error Handling Strategy

| Scenario | User Feedback |
|----------|---------------|
| Empty search input | Inline validation message |
| Word not found (404) | "Word not found" with searched term |
| Network failure | Connectivity message + Retry |
| Malformed API response | Safe fallback message, no crash |
| Audio playback failure | Toast/inline message, icon disabled |
| No audio available | Hide speaker icon |

## 8. Technology Stack

- **Framework:** React Native with Expo CLI
- **Language:** TypeScript
- **HTTP Client:** axios
- **Navigation:** @react-navigation/drawer + native stack
- **Audio:** expo-av
- **Persistence:** @react-native-async-storage/async-storage
