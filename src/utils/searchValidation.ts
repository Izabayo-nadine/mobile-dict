export const SEARCH_VALIDATION_MESSAGES = {
  empty: 'Please enter a word to search.',
  multipleWords: 'Please search for one word, not a sentence.',
  numbers: 'Please search for a word instead of numbers.',
  symbols: 'Please search for a word instead of numbers.',
} as const;

export type SearchValidationResult =
  | { valid: true; word: string }
  | { valid: false; message: string; suggestion?: string };

const SINGLE_WORD_PATTERN = /^[a-zA-Z]+(?:[-'][a-zA-Z]+)*$/;

export function getSpacedLettersCorrection(input: string): string | null {
  const parts = input.trim().split(/\s+/);
  if (parts.length < 2) return null;

  const allSingleLetters = parts.every((part) => part.length === 1 && /[a-zA-Z]/.test(part));
  if (!allSingleLetters) return null;

  return parts.join('').toLowerCase();
}

export function validateSearchInput(input: string): SearchValidationResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { valid: false, message: SEARCH_VALIDATION_MESSAGES.empty };
  }

  const spacedCorrection = getSpacedLettersCorrection(trimmed);
  if (spacedCorrection) {
    return {
      valid: false,
      message: `Did you mean "${spacedCorrection}"? Enter the word without spaces between letters.`,
      suggestion: spacedCorrection,
    };
  }

  if (trimmed.split(/\s+/).length > 1) {
    return { valid: false, message: SEARCH_VALIDATION_MESSAGES.multipleWords };
  }

  if (/\d/.test(trimmed)) {
    return { valid: false, message: SEARCH_VALIDATION_MESSAGES.numbers };
  }

  if (!SINGLE_WORD_PATTERN.test(trimmed)) {
    return { valid: false, message: SEARCH_VALIDATION_MESSAGES.symbols };
  }

  return { valid: true, word: trimmed };
}
