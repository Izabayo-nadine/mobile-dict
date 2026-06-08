import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = '@dictionary_search_history';
const MAX_HISTORY = 50;

export async function loadSearchHistory(): Promise<string[]> {
  try {
    const stored = await AsyncStorage.getItem(HISTORY_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveSearchHistory(history: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Persistence failure should not block the app
  }
}

export async function clearSearchHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch {
    // Persistence failure should not block the app
  }
}

export function addToHistory(history: string[], word: string): string[] {
  const normalized = word.trim().toLowerCase();
  if (!normalized) return history;

  if (history[0]?.toLowerCase() === normalized) {
    return history;
  }

  const filtered = history.filter((item) => item.toLowerCase() !== normalized);
  return [normalized, ...filtered].slice(0, MAX_HISTORY);
}

export function removeFromHistory(history: string[], word: string): string[] {
  const normalized = word.trim().toLowerCase();
  if (!normalized) return history;

  return history.filter((item) => item.toLowerCase() !== normalized);
}
