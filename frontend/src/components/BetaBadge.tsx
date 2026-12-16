import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTranslation } from 'react-i18next';

interface BetaBadgeProps {
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

/** Mention visible « version bêta » — site aila.family et application AÏLA */
export default function BetaBadge({ style, compact = false }: BetaBadgeProps) {
  const { t } = useTranslation();

  return (
    <View
      style={[styles.badge, compact && styles.badgeCompact, style]}
      accessibilityRole="text"
      accessibilityLabel={t('common.betaVersion')}
    >
      <Text style={[styles.text, compact && styles.textCompact]}>{t('common.beta')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'center',
  },
  badgeCompact: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: {
    color: '#D4AF37',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  textCompact: {
    fontSize: 10,
    letterSpacing: 1,
  },
});
