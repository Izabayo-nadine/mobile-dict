import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../constants/theme';
import { usePronunciationPlayer } from '../hooks/usePronunciationPlayer';

interface AudioButtonProps {
  url: string;
  accent?: string | null;
  phonetic?: string;
}

export function AudioButton({ url, accent, phonetic }: AudioButtonProps) {
  const { play, pause, stop, isPlaying, isLoading, error } = usePronunciationPlayer(url);

  if (!url) return null;

  const handlePress = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.labelGroup}>
          {accent ? (
            <View style={styles.accentBadge}>
              <Text style={styles.accentText}>{accent}</Text>
            </View>
          ) : (
            <Text style={styles.fallbackLabel}>Audio</Text>
          )}
          {phonetic ? (
            <Text style={styles.phonetic} numberOfLines={2}>
              {phonetic}
            </Text>
          ) : null}
        </View>

        <View style={styles.controls}>
          <Pressable
            style={[styles.playButton, isPlaying && styles.playButtonActive]}
            onPress={handlePress}
            disabled={isLoading}
            accessibilityLabel={`Play ${accent ?? 'pronunciation'}`}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons
                name={isPlaying ? 'pause' : 'volume-high'}
                size={20}
                color={isPlaying ? colors.surface : colors.primary}
              />
            )}
          </Pressable>
          {isPlaying && (
            <Pressable
              style={styles.stopButton}
              onPress={stop}
              accessibilityLabel="Stop pronunciation"
            >
              <Ionicons name="stop" size={14} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 150,
    maxWidth: '100%',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  labelGroup: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  accentBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: 6,
  },
  accentText: {
    fontSize: typography.small,
    fontWeight: '700',
    color: colors.surface,
    letterSpacing: 0.6,
  },
  fallbackLabel: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textMuted,
  },
  phonetic: {
    fontSize: typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
    flexShrink: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonActive: {
    backgroundColor: colors.primary,
  },
  stopButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    fontSize: typography.small,
    color: colors.error,
  },
});
