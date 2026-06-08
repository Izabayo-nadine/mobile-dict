import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../constants/theme';
import { DictionaryEntry, Phonetic } from '../types/dictionary';
import { getAccentFromAudioUrl, getResponsiveWordFontSize } from '../utils/pronunciation';
import { AudioButton } from './AudioButton';

interface WordHeaderProps {
  entry: DictionaryEntry;
}

function getPhoneticTextsWithoutAudio(entry: DictionaryEntry): string[] {
  const texts = entry.phonetics
    .filter((p) => !p.audio && p.text)
    .map((p) => p.text!)
    .filter(Boolean);

  if (texts.length > 0) return [...new Set(texts)];
  if (entry.phonetic && !entry.phonetics.some((p) => p.audio)) {
    return [entry.phonetic];
  }
  return [];
}

function getAudioPhonetics(entry: DictionaryEntry): Phonetic[] {
  return entry.phonetics.filter((p) => p.audio && p.audio.length > 0);
}

export function WordHeader({ entry }: WordHeaderProps) {
  const audioPhonetics = getAudioPhonetics(entry);
  const phoneticsWithoutAudio = getPhoneticTextsWithoutAudio(entry);
  const wordFontSize = getResponsiveWordFontSize(entry.word);

  return (
    <View style={styles.container}>
      <Text
        style={[styles.word, { fontSize: wordFontSize }]}
        accessibilityRole="header"
      >
        {entry.word}
      </Text>

      {phoneticsWithoutAudio.length > 0 && (
        <Text style={styles.phoneticSummary}>
          {phoneticsWithoutAudio.join(' · ')}
        </Text>
      )}

      {audioPhonetics.length > 0 && (
        <View style={styles.pronunciationSection}>
          <Text style={styles.sectionLabel}>Pronunciations</Text>
          <View style={styles.audioGrid}>
            {audioPhonetics.map((phonetic, index) => (
              <AudioButton
                key={`${phonetic.audio}-${index}`}
                url={phonetic.audio!}
                accent={getAccentFromAudioUrl(phonetic.audio!)}
                phonetic={phonetic.text}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  word: {
    fontWeight: '800',
    color: colors.text,
    textTransform: 'capitalize',
    flexShrink: 1,
  },
  phoneticSummary: {
    fontSize: typography.body,
    color: colors.textMuted,
    fontStyle: 'italic',
    flexShrink: 1,
  },
  pronunciationSection: {
    gap: spacing.sm,
  },
  sectionLabel: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  audioGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
