import React from 'react';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../constants/theme';
import { useDictionary } from '../context/DictionaryContext';

export function DrawerContent(props: DrawerContentComponentProps) {
  const insets = useSafeAreaInsets();
  const { searchHistory, searchWord, loading, clearHistory, removeHistoryItem } =
    useDictionary();

  const handleClearHistory = () => {
    Alert.alert(
      'Clear History',
      'Remove all searched words from your history?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearHistory },
      ]
    );
  };

  const handleHistoryPress = async (word: string) => {
    await searchWord(word);
    props.navigation.navigate('Main', {
      screen: 'WordDetail',
      params: { word },
    });
    props.navigation.closeDrawer();
  };

  const renderHistoryItem = ({ item: word }: { item: string }) => (
    <View style={styles.historyItem}>
      <Pressable
        style={styles.historyMain}
        onPress={() => handleHistoryPress(word)}
        disabled={loading}
      >
        <Ionicons name="time-outline" size={18} color={colors.textMuted} />
        <Text style={styles.historyWord} numberOfLines={2} ellipsizeMode="tail">
          {word}
        </Text>
      </Pressable>
      <Pressable
        style={styles.removeButton}
        onPress={() => removeHistoryItem(word)}
        accessibilityLabel={`Remove ${word} from history`}
      >
        <Ionicons name="close-circle-outline" size={22} color={colors.textMuted} />
      </Pressable>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.appName}>LexiTech Dictionary</Text>
        <Text style={styles.tagline}>Your word reference companion</Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Search History</Text>
        {searchHistory.length > 0 && (
          <Pressable onPress={handleClearHistory} style={styles.clearButton}>
            <Ionicons name="trash-outline" size={16} color={colors.error} />
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={searchHistory}
        keyExtractor={(word) => word}
        renderItem={renderHistoryItem}
        style={styles.historyList}
        contentContainerStyle={[
          styles.historyListContent,
          { paddingBottom: insets.bottom + spacing.md },
        ]}
        showsVerticalScrollIndicator
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyText}>No searches yet</Text>
            <Text style={styles.emptySubtext}>
              Words you look up will appear here for quick access.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  historyList: {
    flex: 1,
  },
  historyListContent: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.md,
  },
  appName: {
    fontSize: typography.heading,
    fontWeight: '800',
    color: colors.primary,
  },
  tagline: {
    fontSize: typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  clearText: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.error,
  },
  emptyHistory: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  emptyText: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  emptySubtext: {
    fontSize: typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.sm,
    gap: spacing.xs,
  },
  historyMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  historyWord: {
    flex: 1,
    fontSize: typography.body,
    color: colors.text,
    textTransform: 'capitalize',
    flexShrink: 1,
  },
  removeButton: {
    padding: spacing.xs,
  },
});
