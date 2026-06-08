import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DictionaryApiError, fetchWordDefinition } from '../services/dictionaryApi';
import {
  addToHistory,
  clearSearchHistory,
  loadSearchHistory,
  removeFromHistory,
  saveSearchHistory,
} from '../services/historyStorage';
import { DictionaryEntry } from '../types/dictionary';
import { validateSearchInput } from '../utils/searchValidation';

interface DictionaryContextValue {
  entries: DictionaryEntry[];
  searchHistory: string[];
  loading: boolean;
  error: string | null;
  errorTitle: string | null;
  lastSearchedWord: string | null;
  searchWord: (word: string) => Promise<boolean>;
  clearError: () => void;
  clearHistory: () => Promise<void>;
  removeHistoryItem: (word: string) => Promise<void>;
  retryLastSearch: () => Promise<boolean>;
}

const DictionaryContext = createContext<DictionaryContextValue | null>(null);

export function DictionaryProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<DictionaryEntry[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState<string | null>(null);
  const [lastSearchedWord, setLastSearchedWord] = useState<string | null>(null);

  useEffect(() => {
    loadSearchHistory().then(setSearchHistory);
  }, []);

  const searchWord = useCallback(async (word: string): Promise<boolean> => {
    const validation = validateSearchInput(word);
    if (!validation.valid) {
      setError(validation.message);
      setErrorTitle('Validation Error');
      return false;
    }

    const trimmed = validation.word;

    setLoading(true);
    setError(null);
    setErrorTitle(null);
    setLastSearchedWord(trimmed);

    try {
      const data = await fetchWordDefinition(trimmed);
      setEntries(data);

      let updatedHistory = searchHistory;
      setSearchHistory((prev) => {
        updatedHistory = addToHistory(prev, trimmed);
        return updatedHistory;
      });
      await saveSearchHistory(updatedHistory);

      return true;
    } catch (err) {
      setEntries([]);

      if (err instanceof DictionaryApiError) {
        setError(err.message);
        setErrorTitle(err.title ?? (err.statusCode === 404 ? 'Word not found' : 'Error'));
      } else {
        setError('An unexpected error occurred. Please try again.');
        setErrorTitle('Error');
      }

      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
    setErrorTitle(null);
  }, []);

  const clearHistory = useCallback(async () => {
    setSearchHistory([]);
    await clearSearchHistory();
  }, []);

  const removeHistoryItem = useCallback(async (word: string) => {
    let updatedHistory = searchHistory;
    setSearchHistory((prev) => {
      updatedHistory = removeFromHistory(prev, word);
      return updatedHistory;
    });
    await saveSearchHistory(updatedHistory);
  }, []);

  const retryLastSearch = useCallback(async (): Promise<boolean> => {
    if (!lastSearchedWord) return false;
    return searchWord(lastSearchedWord);
  }, [lastSearchedWord, searchWord]);

  const value = useMemo(
    () => ({
      entries,
      searchHistory,
      loading,
      error,
      errorTitle,
      lastSearchedWord,
      searchWord,
      clearError,
      clearHistory,
      removeHistoryItem,
      retryLastSearch,
    }),
    [
      entries,
      searchHistory,
      loading,
      error,
      errorTitle,
      lastSearchedWord,
      searchWord,
      clearError,
      clearHistory,
      removeHistoryItem,
      retryLastSearch,
    ]
  );

  return (
    <DictionaryContext.Provider value={value}>{children}</DictionaryContext.Provider>
  );
}

export function useDictionary() {
  const context = useContext(DictionaryContext);
  if (!context) {
    throw new Error('useDictionary must be used within a DictionaryProvider');
  }
  return context;
}
