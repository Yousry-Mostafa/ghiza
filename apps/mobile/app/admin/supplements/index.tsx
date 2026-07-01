// BUG 5 FIX: Admin supplement list screen — was completely missing.
// Lists all supplements with name, category, buy link count, and verified status.
// Supports search and navigation to the edit screen per supplement.
// "+ إضافة مكمل جديد" button navigates to a create flow.
import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet, Text, View, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

interface Supplement {
  id: string;
  nameAr: string;
  nameEn: string;
  category: string;
  isVerified: boolean;
  _count: { buyLinks: number };
}

export default function AdminSupplementsListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [supplements, setSupplements] = useState<Supplement[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSupplements = useCallback(async (query?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const url = `${API_BASE}/admin/supplements${query ? `?q=${encodeURIComponent(query)}` : ''}`;
      const response = await fetch(url, {
        headers: {
          // Authorization would be set with Clerk token in production
          'Accept': 'application/json',
        },
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.message || 'فشل تحميل المكملات');
      }
      const data = await response.json();
      setSupplements(data);
    } catch (err: any) {
      setError(err?.message || 'حدث خطأ أثناء تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSupplements();
  }, [fetchSupplements]);

  const handleSearch = () => {
    fetchSupplements(searchQuery);
  };

  const getCategoryLabel = (cat: string) => {
    const labels: Record<string, string> = {
      PROTEIN: 'بروتين',
      CREATINE: 'كرياتين',
      VITAMINS: 'فيتامينات',
      AMINO_ACIDS: 'أحماض أمينية',
      FAT_BURNERS: 'حارقات دهون',
      PRE_WORKOUT: 'قبل التمرين',
      JOINT_SUPPORT: 'مفاصل',
      OMEGA: 'أوميغا',
      OTHER: 'أخرى',
    };
    return labels[cat] || cat;
  };

  const renderItem = ({ item }: { item: Supplement }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={() => router.push({ pathname: '/admin/supplements/[id]/edit', params: { id: item.id } })}
    >
      <View style={styles.rowLeft}>
        <Ionicons name="chevron-forward" size={16} color="#888" />
      </View>
      <View style={styles.rowRight}>
        <View style={styles.rowTitleRow}>
          <Text style={styles.rowName}>{item.nameAr}</Text>
          {item.isVerified && (
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>✓ موثق</Text>
            </View>
          )}
        </View>
        <View style={styles.rowMeta}>
          <Text style={styles.rowCategory}>{getCategoryLabel(item.category)}</Text>
          <Text style={styles.rowLinks}>{item._count.buyLinks} رابط شراء</Text>
        </View>
        <Text style={styles.rowNameEn}>{item.nameEn}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push({ pathname: '/admin/supplements/[id]/edit', params: { id: 'new' } })}
        >
          <Ionicons name="add" size={20} color="#FFF" />
          <Text style={styles.addBtnText}>إضافة مكمل جديد</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>إدارة المكملات 🛡️</Text>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Ionicons name="search" size={18} color="#FFF" />
        </TouchableOpacity>
        <TextInput
          style={styles.searchInput}
          placeholder="بحث باسم المكمل..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          placeholderTextColor="#999"
        />
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2D6A4F" />
          <Text style={styles.loadingText}>جاري التحميل...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle" size={40} color="#D90429" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => fetchSupplements()}>
            <Text style={styles.retryBtnText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={supplements}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>لا توجد مكملات حتى الآن</Text>
            </View>
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  addBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#2D6A4F',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
    fontSize: 14,
  },
  searchBtn: {
    width: 40,
    height: 40,
    backgroundColor: '#2D6A4F',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowLeft: {
    marginLeft: 4,
  },
  rowRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  rowTitleRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  rowName: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  verifiedBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  verifiedText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  rowMeta: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginBottom: 2,
  },
  rowCategory: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#F4A261',
  },
  rowLinks: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  rowNameEn: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#aaa',
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0EE',
    marginHorizontal: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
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
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#888',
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
});
