# Dictionary Mobile App

Cross-platform React Native dictionary application built with Expo for LexiTech Solutions Ltd.

## Features

- Search English words via the [Free Dictionary API](https://dictionaryapi.dev/)
- View definitions, parts of speech, phonetics, and example sentences
- Play word pronunciations with play/pause/stop controls
- Drawer navigation with deduplicated search history
- Comprehensive error handling (validation, 404, network errors, retry)

## Tech Stack

- React Native + Expo
- TypeScript
- axios (API requests)
- React Navigation (Drawer + Stack)
- expo-av (audio playback)
- AsyncStorage (search history)

## Getting Started

### Prerequisites

- Node.js 18+
- Expo Go app on your Android/iOS device, or an emulator

### Install & Run

```bash
npm install
npx expo start
```

Then press:
- `a` for Android emulator
- `i` for iOS simulator (macOS only)
- Scan the QR code with Expo Go on a physical device

## Project Structure

```
src/
  components/     # Reusable UI components
  constants/      # Theme tokens
  context/        # Global app state
  hooks/          # Custom hooks (audio player)
  navigation/     # Drawer + Stack navigators
  screens/        # Search and Word Detail screens
  services/       # API and storage services
  types/          # TypeScript interfaces
DESIGN.md         # Architecture and data flow documentation
```

## API

```
GET https://api.dictionaryapi.dev/api/v2/entries/en/{word}
```
