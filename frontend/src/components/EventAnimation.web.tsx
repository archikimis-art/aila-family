import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform } from 'react-native';

interface EventAnimationProps {
  visible: boolean;
  eventType: 'birthday' | 'birth' | 'graduation' | 'wedding' | 'newyear' | 'holiday' | 'custom';
  title: string;
  subtitle?: string;
  personName?: string;
  onClose: () => void;
}

/**
 * Web stub — avoids react-native-reanimated / worklets, which crash the web bundle
 * with "createSerializableObject should never be called in JSWorklets".
 */
export default function EventAnimation({
  visible,
  title,
  subtitle,
  personName,
  onClose,
}: EventAnimationProps) {
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(onClose, 2800);
    return () => clearTimeout(timer);
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <View style={styles.card}>
          <Text style={styles.emoji}>✨</Text>
          <Text style={styles.title}>{title}</Text>
          {!!personName && <Text style={styles.person}>{personName}</Text>}
          {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          {Platform.OS === 'web' && (
            <Text style={styles.hint}>Appuyez pour fermer</Text>
          )}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 22, 40, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#13283F',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.45)',
    paddingVertical: 28,
    paddingHorizontal: 32,
    alignItems: 'center',
    maxWidth: 360,
    width: '100%',
  },
  emoji: {
    fontSize: 36,
    marginBottom: 10,
  },
  title: {
    color: '#D4AF37',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  person: {
    color: '#F5E6C8',
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  subtitle: {
    color: '#8BA1B7',
    fontSize: 14,
    marginTop: 6,
    textAlign: 'center',
  },
  hint: {
    color: '#6B7C93',
    fontSize: 12,
    marginTop: 16,
  },
});
