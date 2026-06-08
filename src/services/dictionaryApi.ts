import axios from 'axios';
import { ApiErrorResponse, DictionaryEntry } from '../types/dictionary';
import { validateSearchInput } from '../utils/searchValidation';

const BASE_URL = 'https://api.dictionaryapi.dev/api/v2/entries/en';

export class DictionaryApiError extends Error {
  statusCode?: number;
  title?: string;

  constructor(message: string, statusCode?: number, title?: string) {
    super(message);
    this.name = 'DictionaryApiError';
    this.statusCode = statusCode;
    this.title = title;
  }
}

export async function fetchWordDefinition(word: string): Promise<DictionaryEntry[]> {
  const validation = validateSearchInput(word);
  if (!validation.valid) {
    throw new DictionaryApiError(validation.message);
  }

  const trimmed = validation.word;

  try {
    const response = await axios.get<DictionaryEntry[]>(
      `${BASE_URL}/${encodeURIComponent(trimmed.toLowerCase())}`,
      { timeout: 15000 }
    );

    if (!Array.isArray(response.data) || response.data.length === 0) {
      throw new DictionaryApiError(
        'Received an unexpected response from the dictionary. Please try again.'
      );
    }

    return response.data;
  } catch (error) {
    if (error instanceof DictionaryApiError) {
      throw error;
    }

    if (axios.isAxiosError(error)) {
      if (!error.response) {
        throw new DictionaryApiError(
          'Network error. Please check your internet connection and try again.'
        );
      }

      if (error.response.status === 404) {
        const data = error.response.data as ApiErrorResponse;
        throw new DictionaryApiError(
          data?.message ?? `Sorry, "${trimmed}" was not found in the dictionary.`,
          404,
          data?.title ?? 'Word not found'
        );
      }

      if (error.response.status === 429) {
        throw new DictionaryApiError(
          'Too many requests. Please wait a moment and try again.',
          429,
          'Rate limit reached'
        );
      }

      if (error.response.status >= 500) {
        throw new DictionaryApiError(
          'The dictionary service is temporarily unavailable. Please try again.',
          error.response.status,
          'Server error'
        );
      }

      throw new DictionaryApiError(
        `Unable to fetch the word (error ${error.response.status}). Please try again.`,
        error.response.status
      );
    }

    throw new DictionaryApiError('An unexpected error occurred. Please try again.');
  }
}
