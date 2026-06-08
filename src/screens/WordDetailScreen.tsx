import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DrawerActions, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ErrorView } from '../components/ErrorView';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { MeaningCard } from '../components/MeaningCard';
import { ScreenLayout } from '../components/ScreenLayout';
import { SearchBar } from '../components/SearchBar';
import { WordHeader } from '../components/WordHeader';
import { colors, spacing, typography } from '../constants/theme';
import { useDictionary } from '../context/DictionaryContext';
import { RootStackParamList } from '../types/dictionary';

type WordDetailRoute = RouteProp<RootStackParamList, 'WordDetail'>;
type WordDetailNavigation = NativeStackNavigationProp<RootStackParamList, 'WordDetail'>;

export function WordDetailScreen() {
  const route = useRoute<WordDetailRoute>();
  const navigation = useNavigation<WordDetailNavigation>();
  const { word } = route.params;

  const {
    entries,
    loading,
    error,
    errorTitle,
    lastSearchedWord,
    searchWord,
    retryLastSearch,
    clearError,
  } = useDictionary();

  useEffect(() => {
    const normalizedWord = word.trim().toLowerCase();
    const alreadyLoaded =
      lastSearchedWord?.trim().toLowerCase() === normalizedWord &&
      entries.length > 0 &&
      !error;

    if (alreadyLoaded) return;

    clearError();
    searchWord(word);
  }, [word]);

  const handleSearch = async (newWord: string) => {
    clearError();
    const success = await searchWord(newWord);
    if (success) {
      navigation.setParams({ word: newWord });
    }
  };

  return (
    <ScreenLayout>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Pressable
            style={styles.menuButton}
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          >
            <Ionicons name="menu" size={24} color={colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Word Details</Text>
        </View>

        <View style={styles.searchSection}>
          <SearchBar onSearch={handleSearch} loading={loading} initialValue={word} />
        </View>

        {loading && <LoadingIndicator message="Fetching definitions..." />}

        {!loading && error && (
          <ErrorView
            title={errorTitle ?? 'Error'}
            message={error}
            onRetry={retryLastSearch}
          />
        )}

        {!loading && !error && entries.length > 0 && (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {entries.map((entry, index) => (
              <View key={`${entry.word}-${index}`}>
                <WordHeader entry={entry} />
                <View style={styles.meanings}>
                  {entry.meanings.map((meaning, meaningIndex) => (
                    <MeaningCard
                      key={`${meaning.partOfSpeech}-${meaningIndex}`}
                      meaning={meaning}
                    />
                  ))}
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  inner: {
    flex: 1,
  },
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
  searchSection: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  meanings: {
    padding: spacing.md,
  },
});
