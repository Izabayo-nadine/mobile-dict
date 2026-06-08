import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable } from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { ErrorView } from '../components/ErrorView';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { ScreenLayout } from '../components/ScreenLayout';
import { SearchBar } from '../components/SearchBar';
import { colors, spacing, typography } from '../constants/theme';
import { useDictionary } from '../context/DictionaryContext';
import { RootStackParamList } from '../types/dictionary';

type SearchNavigation = NativeStackNavigationProp<RootStackParamList, 'Search'>;

export function SearchScreen() {
  const navigation = useNavigation<SearchNavigation>();
  const { loading, error, errorTitle, searchWord, retryLastSearch, clearError } = useDictionary();

  const handleSearch = async (word: string) => {
    clearError();
    const success = await searchWord(word);
    if (success) {
      navigation.navigate('WordDetail', { word });
    }
  };

  return (
    <ScreenLayout scrollable>
      <View style={styles.header}>
        <Pressable
          style={styles.menuButton}
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        >
          <Ionicons name="menu" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Dictionary</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>Look up word meanings, pronunciations, and examples</Text>
        <SearchBar onSearch={handleSearch} loading={loading} />

        {loading && <LoadingIndicator message="Looking up word..." />}

        {!loading && error && (
          <ErrorView
            title={errorTitle ?? 'Error'}
            message={error}
            onRetry={retryLastSearch}
          />
        )}

        {!loading && !error && (
          <EmptyState
            title="Search for a word"
            message="Enter any English word above to see its definitions, phonetics, and usage examples."
          />
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  menuButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.heading,
    fontWeight: '700',
    color: colors.text,
    flexShrink: 1,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  subtitle: {
    fontSize: typography.body,
    color: colors.textMuted,
    lineHeight: 22,
    flexShrink: 1,
  },
});
