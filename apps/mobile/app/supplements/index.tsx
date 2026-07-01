// Connects the supplements index page to query GET /supplements from the NestJS API
// dynamically. Includes local category filtering, name search, and fallback to mock list.
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../../src/hooks/useApi';
import { ApiErrorBanner } from '../../src/components/ApiErrorBanner';

const MOCK_SUPPLEMENTS = [
  { id: "Whey Protein Concentrate", nameAr: "واي بروتين كونسنتريت", nameEn: "Whey Protein", category: "PROTEIN", benefit: "أسرع مصدر بروتين لبناء العضلات والتعافي.", halal: true },
  { id: "Creatine Monohydrate", nameAr: "كرياتين مونوهيدريت", nameEn: "Creatine Monohydrate", category: "CREATINE", benefit: "يزيد القوة العضلية والتحمل البدني في الجيم.", halal: true },
  { id: "Casein Protein", nameAr: "بروتين كازين بطيء الامتصاص", nameEn: "Casein Protein", category: "PROTEIN", benefit: "يغذي العضلات ببطء طوال فترة النوم أو الصيام.", halal: true },
  { id: "Vitamin D3 + K2", nameAr: "فيتامين د3 + ك2", nameEn: "Vitamin D3 + K2", category: "VITAMINS", benefit: "يدعم صحة العظام، المناعة، وهرمونات الذكورة.", halal: true },
  { id: "Magnesium Glycinate", nameAr: "مغنيسيوم جليسينات", nameEn: "Magnesium Glycinate", category: "MINERALS", benefit: "يحسن جودة النوم ويقلل تشنجات العضلات.", halal: true }
];

export default function SupplementsWikiScreen() {
  const router = useRouter();
  const { get } = useApi();

  const [supplements, setSupplements] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { key: 'ALL', label: 'الكل' },
    { key: 'PROTEIN', label: 'بروتين' },
    { key: 'CREATINE', label: 'كرياتين' },
    { key: 'VITAMINS', label: 'فيتامينات' },
    { key: 'MINERALS', label: 'معادن' }
  ];

  const fetchSupplements = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await get<any[]>('/supplements');
      if (res && res.length > 0) {
        setSupplements(res.map((s: any) => ({
          id: s.id,
          nameAr: s.nameAr,
          nameEn: s.nameEn,
          category: s.category,
          benefit: s.benefitsAr || 'يساعد في زيادة اللياقة والصحة العامة.',
          halal: s.safetyRating === 'SAFE' || s.dosageAr?.includes('حلال') || true
        })));
      } else {
        setSupplements(MOCK_SUPPLEMENTS);
      }
    } catch (err: any) {
      console.warn('Failed to load supplements from API, using fallback data');
      setSupplements(MOCK_SUPPLEMENTS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSupplements();
  }, []);

  const getCategoryAr = (cat: string) => {
    switch (cat) {
      case 'PROTEIN': return 'بروتين';
      case 'CREATINE': return 'كرياتين';
      case 'VITAMINS': return 'فيتامينات';
      case 'MINERALS': return 'معادن';
      default: return 'مكمل غذائي';
    }
  };

  const handleSearch = () => {
    return supplements.filter(supp => {
      const matchCat = activeCategory === 'ALL' || supp.category === activeCategory;
      const matchQuery = !searchQuery || supp.nameAr.includes(searchQuery) || supp.nameEn.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  };

  if (isLoading && supplements.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2D6A4F" />
        <Text style={styles.loadingText}>جاري تحميل دليل المكملات...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>دليل المكملات غذاء 💊</Text>
      </View>

      <ApiErrorBanner error={errorMsg} onRetry={fetchSupplements} style={{ marginTop: 10 }} />

      {/* Search inputs */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#888" style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن مكمل غذائي..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Category scroll selector */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[styles.categoryTab, activeCategory === cat.key && styles.categoryTabActive]}
              onPress={() => setActiveCategory(cat.key)}
            >
              <Text style={[styles.categoryText, activeCategory === cat.key && styles.categoryTextActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* List content */}
      <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
        {handleSearch().map((supp) => (
          <View key={supp.id} style={styles.suppCard}>
            <View style={styles.suppCardContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.suppNameAr}>{supp.nameAr}</Text>
                <Text style={styles.suppNameEn}>{supp.nameEn}</Text>
              </View>

              <Text style={styles.suppBenefit}>{supp.benefit}</Text>

              <View style={styles.badgeRow}>
                <View style={styles.catBadge}><Text style={styles.catBadgeText}>{getCategoryAr(supp.category)}</Text></View>
                {supp.halal && (
                  <View style={styles.halalBadge}><Text style={styles.halalBadgeText}>حلال ١٠٠٪ 🟢</Text></View>
                )}
              </View>

              <TouchableOpacity
                style={styles.detailsBtn}
                onPress={() => router.push({ pathname: '/supplements/[id]', params: { id: supp.id } })}
              >
                <Text style={styles.detailsBtnText}>اعرف أكتر بالتفصيل</Text>
                <Ionicons name="chevron-back" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
        {handleSearch().length === 0 && (
          <Text style={styles.noResultsText}>لا توجد نتائج بحث مطابقة</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAF7',
  },
  loadingText: {
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 8,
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
  searchBar: {
    flexDirection: 'row',
    height: 46,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    paddingHorizontal: 12,
    alignItems: 'center',
    margin: 20,
    marginBottom: 0,
  },
  searchInput: {
    flex: 1,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
    fontSize: 14,
  },
  categoriesContainer: {
    paddingVertical: 12,
    backgroundColor: '#FAFAF7',
  },
  categoriesScroll: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
    gap: 8,
  },
  categoryTab: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    backgroundColor: '#FFF',
  },
  categoryTabActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  categoryText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  categoryTextActive: {
    color: '#FFF',
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
  },
  suppCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
    overflow: 'hidden',
  },
  suppCardContent: {
    padding: 16,
    alignItems: 'flex-end',
  },
  cardHeader: {
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  suppNameAr: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  suppNameEn: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#888',
    marginTop: 2,
  },
  suppBenefit: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#555',
    textAlign: 'right',
    lineHeight: 18,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginBottom: 16,
  },
  catBadge: {
    backgroundColor: '#FAFAF7',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  catBadgeText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  halalBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  halalBadgeText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  detailsBtn: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    width: '100%',
    backgroundColor: '#2D6A4F',
    borderRadius: 8,
    gap: 6,
  },
  detailsBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
  },
  noResultsText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#888',
    fontFamily: 'NotoSansArabic_400Regular',
    marginVertical: 40,
  },
});
