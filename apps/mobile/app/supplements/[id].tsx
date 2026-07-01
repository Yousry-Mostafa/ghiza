// Connects the supplement details screen to query GET /supplements/:id from the NestJS API
// dynamically using the useApi hook. Preserves the "Coming Soon" styling for placeholder purchase links.
import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../../src/hooks/useApi';

export default function SupplementDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { get } = useApi();

  const [supp, setSupp] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSupplement = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await get<any>(`/supplements/${encodeURIComponent(id as string)}`);
      setSupp(data);
    } catch (err: any) {
      setError(err.messageAr || 'حدث خطأ أثناء تحميل بيانات المكمل');
    } finally {
      setIsLoading(false);
    }
  }, [id, get]);

  useEffect(() => {
    fetchSupplement();
  }, [fetchSupplement]);

  const isLinkPlaceholder = (url: string | null | undefined): boolean => {
    if (!url) return true;
    if (url.trim() === '') return true;
    if (url === 'PLACEHOLDER_ADMIN_FILL') return true;
    return false;
  };

  const handleBuy = (url: string) => {
    if (isLinkPlaceholder(url)) return;
    Linking.openURL(url).catch(() => {
      // Graceful error
    });
  };

  const handleAskAI = () => {
    if (!supp) return;
    router.push({
      pathname: '/(tabs)/ai-chat',
      params: { prefill: `قولي إيه هي الطريقة الأنسب لتناول مكمل ${supp.nameAr} والجرعة الصح؟ وهل فيه أي أضرار جانبية؟` }
    });
  };

  if (isLoading) {
    return (
      <View style={styles.centerScreen}>
        <ActivityIndicator size="large" color="#2D6A4F" />
        <Text style={styles.loadingText}>جاري تحميل بيانات المكمل...</Text>
      </View>
    );
  }

  if (error || !supp) {
    return (
      <View style={styles.centerScreen}>
        <Ionicons name="alert-circle" size={40} color="#D90429" />
        <Text style={styles.errorText}>{error || 'المكمل غير موجود'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchSupplement}>
          <Text style={styles.retryBtnText}>إعادة المحاولة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Parse lists if they are stored as JSON strings
  const benefits = Array.isArray(supp.benefitsAr) ? supp.benefitsAr : [];
  const warnings = Array.isArray(supp.warningsAr) ? supp.warningsAr : [];
  const buyLinks = Array.isArray(supp.buyLinks) ? supp.buyLinks : [];
  const interactions = Array.isArray(supp.interactions) ? supp.interactions : [];

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>معلومات المكمل</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Ionicons name="medical" size={60} color="#2D6A4F" />
          <Text style={styles.suppTitle}>{supp.nameAr}</Text>
          <Text style={styles.suppSubtitle}>{supp.nameEn}</Text>
          {supp.safetyRating === 'SAFE' && (
            <View style={styles.halalBadge}>
              <Text style={styles.halalText}>حلال وموثوق ١٠٠٪ 🟢</Text>
            </View>
          )}
        </View>

        {/* 1. Description */}
        {supp.descriptionAr ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>إيه هو وبيعمل إيه؟ 🤔</Text>
            <Text style={styles.sectionText}>{supp.descriptionAr}</Text>
          </View>
        ) : null}

        {/* 2. Benefits */}
        {benefits.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>الفوائد والمميزات ⭐</Text>
            {benefits.map((benefit: string, idx: number) => (
              <View key={idx} style={styles.bulletRow}>
                <Ionicons name="checkmark-circle" size={18} color="#2D6A4F" style={{ marginLeft: 8 }} />
                <Text style={styles.bulletText}>{benefit}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 3. Dosage (Green Card) */}
        {supp.dosageAr ? (
          <View style={[styles.sectionCard, styles.dosageCard]}>
            <Text style={[styles.sectionTitle, { color: '#FAFAF7' }]}>الجرعة وطريقة التناول 🥄</Text>
            <Text style={styles.dosageText}>{supp.dosageAr}</Text>
          </View>
        ) : null}

        {/* 4. Warnings */}
        {warnings.length > 0 && (
          <View style={[styles.sectionCard, styles.warningCard]}>
            <Text style={[styles.sectionTitle, { color: '#333' }]}>تحذيرات هامة ⚠️</Text>
            {warnings.map((warn: string, idx: number) => (
              <View key={idx} style={styles.bulletRow}>
                <Ionicons name="warning" size={16} color="#F4A261" style={{ marginLeft: 8 }} />
                <Text style={styles.bulletText}>{warn}</Text>
              </View>
            ))}
          </View>
        )}

        {/* 5. Interactions */}
        {interactions.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>التفاعلات والمزج 🔄</Text>
            {interactions.map((inter: any, idx: number) => (
              <View key={idx} style={styles.interactionRow}>
                <Text style={styles.interText}>مع {inter.substance}: {inter.effect}</Text>
                <View style={[
                  styles.severityIndicator,
                  { backgroundColor: inter.severity === 'high' ? '#D90429' : inter.severity === 'medium' ? '#F4A261' : '#2D6A4F' }
                ]} />
              </View>
            ))}
          </View>
        )}

        {/* 6. Buy Links */}
        {buyLinks.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>أماكن الشراء المتوفرة 🛒</Text>
            {buyLinks.map((link: any, idx: number) => {
              const placeholder = isLinkPlaceholder(link.url);
              return (
                <View key={idx} style={styles.buyLinkRow}>
                  {placeholder ? (
                    <View style={styles.soonBadge}>
                      <Text style={styles.soonBadgeText}>قريباً</Text>
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.buyBtn} onPress={() => handleBuy(link.url)}>
                      <Text style={styles.buyBtnText}>
                        اشتري {link.priceEGP ? `${link.priceEGP} ج.م` : ''}
                      </Text>
                    </TouchableOpacity>
                  )}
                  <Text style={styles.storeName}>{link.storeName}</Text>
                </View>
              );
            })}
          </View>
        )}

        {/* 7. Ask AI */}
        <TouchableOpacity style={styles.askAiBtn} onPress={handleAskAI}>
          <Ionicons name="sparkles" size={20} color="#FAFAF7" />
          <Text style={styles.askAiBtnText}>اسأل غذاء AI عن المكمل ده</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#FAFAF7',
    padding: 40,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  errorText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#D90429',
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: '#2D6A4F',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#FFF',
    fontFamily: 'Cairo_700Bold',
    fontSize: 14,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
    backgroundColor: '#FFF',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginRight: 16,
  },
  scrollContent: {
    padding: 20,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 20,
    paddingVertical: 10,
  },
  suppTitle: {
    fontSize: 22,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    marginTop: 12,
    textAlign: 'center',
  },
  suppSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#888',
    marginTop: 2,
    textAlign: 'center',
  },
  halalBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 10,
  },
  halalText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  sectionCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginBottom: 10,
  },
  sectionText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
    textAlign: 'right',
    lineHeight: 22,
  },
  bulletRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 8,
  },
  bulletText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
    textAlign: 'right',
    flex: 1,
  },
  dosageCard: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  dosageText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#E8F5E9',
    textAlign: 'right',
    lineHeight: 22,
  },
  warningCard: {
    backgroundColor: '#FFF8E1',
    borderColor: '#FFE082',
  },
  interactionRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
  },
  interText: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
    textAlign: 'right',
    flex: 1,
  },
  severityIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  buyLinkRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
  },
  storeName: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  buyBtn: {
    backgroundColor: '#2D6A4F',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  buyBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
  },
  soonBadge: {
    backgroundColor: '#E0E0DB',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  soonBadgeText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#888',
  },
  askAiBtn: {
    flexDirection: 'row',
    height: 54,
    backgroundColor: '#2D6A4F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  askAiBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
  },
});
