import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../constants/theme';
import { Meaning } from '../types/dictionary';
import { DefinitionItem } from './DefinitionItem';

interface MeaningCardProps {
  meaning: Meaning;
}

export function MeaningCard({ meaning }: MeaningCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.badge}>
        <Text style={styles.partOfSpeech}>{meaning.partOfSpeech}</Text>
      </View>

      {meaning.definitions.map((definition, index) => (
        <DefinitionItem key={index} definition={definition} index={index} />
      ))}

      {meaning.synonyms.length > 0 && (
        <Text style={styles.meta}>
          <Text style={styles.metaLabel}>Synonyms: </Text>
          {meaning.synonyms.join(', ')}
        </Text>
      )}

      {meaning.antonyms.length > 0 && (
        <Text style={styles.meta}>
          <Text style={styles.metaLabel}>Antonyms: </Text>
          {meaning.antonyms.join(', ')}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    marginBottom: spacing.md,
  },
  partOfSpeech: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'capitalize',
  },
  meta: {
    fontSize: typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  metaLabel: {
    fontWeight: '600',
    color: colors.text,
  },
});
