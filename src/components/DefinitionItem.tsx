import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '../constants/theme';
import { Definition } from '../types/dictionary';

interface DefinitionItemProps {
  definition: Definition;
  index: number;
}

export function DefinitionItem({ definition, index }: DefinitionItemProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.definition}>
        <Text style={styles.index}>{index + 1}. </Text>
        {definition.definition}
      </Text>
      {definition.example && (
        <Text style={styles.example}>"{definition.example}"</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  index: {
    fontWeight: '700',
    color: colors.primary,
  },
  definition: {
    fontSize: typography.body,
    color: colors.text,
    lineHeight: 24,
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  example: {
    fontSize: typography.caption,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginTop: spacing.xs,
    marginLeft: spacing.md,
    lineHeight: 20,
  },
});
