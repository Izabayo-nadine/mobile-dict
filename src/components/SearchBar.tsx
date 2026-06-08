import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, spacing, typography } from '../constants/theme';
import { validateSearchInput } from '../utils/searchValidation';

interface SearchBarProps {
  onSearch: (word: string) => void;
  loading?: boolean;
  initialValue?: string;
}

export function SearchBar({ onSearch, loading = false, initialValue = '' }: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  const clearValidation = () => {
    setValidationError(null);
    setSuggestion(null);
  };

  const handleSuggestedSearch = (word: string) => {
    setQuery(word);
    clearValidation();
    onSearch(word);
  };

  const handleSearch = () => {
    const result = validateSearchInput(query);
    if (!result.valid) {
      setValidationError(result.message);
      setSuggestion(result.suggestion ?? null);
      return;
    }
    clearValidation();
    onSearch(result.word);
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter a word..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            if (validationError || suggestion) clearValidation();
          }}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
          multiline={false}
          scrollEnabled
        />
        <Pressable
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSearch}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? '...' : 'Search'}</Text>
        </Pressable>
      </View>

      {validationError && <Text style={styles.error}>{validationError}</Text>}

      {suggestion && (
        <Pressable
          style={styles.suggestionButton}
          onPress={() => handleSuggestedSearch(suggestion)}
          disabled={loading}
        >
          <Text style={styles.suggestionText}>Search &quot;{suggestion}&quot; instead</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  input: {
    flex: 1,
    minWidth: 120,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: typography.body,
    color: colors.text,
    flexShrink: 1,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: colors.surface,
    fontSize: typography.body,
    fontWeight: '600',
  },
  error: {
    color: colors.error,
    fontSize: typography.caption,
    marginLeft: spacing.xs,
    lineHeight: 20,
  },
  suggestionButton: {
    alignSelf: 'flex-start',
    marginLeft: spacing.xs,
    marginTop: spacing.xs,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  suggestionText: {
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: '600',
  },
});
