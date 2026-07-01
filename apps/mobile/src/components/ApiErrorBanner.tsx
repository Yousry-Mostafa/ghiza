import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ApiErrorBannerProps {
  error: string | null;
  onRetry: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ApiErrorBanner({ error, onRetry, style }: ApiErrorBannerProps) {
  if (!error) return null;

  return (
    <View style={[styles.bannerContainer, style]}>
      <View style={styles.contentRow}>
        <Ionicons name="alert-circle" size={20} color="#FFF" />
        <Text style={styles.errorText}>{error}</Text>
      </View>
      <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
        <Ionicons name="refresh" size={14} color="#E63946" style={{ marginLeft: 4 }} />
        <Text style={styles.retryText}>إعادة المحاولة</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  bannerContainer: {
    backgroundColor: '#E63946',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginVertical: 10,
  },
  contentRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  errorText: {
    color: '#FFF',
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'right',
    flex: 1,
  },
  retryBtn: {
    backgroundColor: '#FFF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  retryText: {
    color: '#E63946',
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
  },
});
