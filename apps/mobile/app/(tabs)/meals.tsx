// Connects the Meals list screen to fetch meal history dynamically from the NestJS backend
// using the /meals/history endpoint.
import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../../src/hooks/useApi';
import { ApiErrorBanner } from '../../src/components/ApiErrorBanner';

export default function MealsScreen() {
  const router = useRouter();
  const { get } = useApi();

  const [meals, setMeals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchMealHistory = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      // Calculate 7 days ago and today
      const today = new Date();
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(today.getDate() - 7);

      const from = sevenDaysAgo.toISOString();
      const to = today.toISOString();

      const response = await get<any[]>(`/meals/history?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
      setMeals(response || []);
    } catch (err: any) {
      setErrorMsg(err.messageAr || 'حدث خطأ أثناء الاتصال بالخادم وتحميل الوجبات');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchMealHistory();
    }, [])
  );

  const getMealTypeAr = (type: string) => {
    switch (type) {
      case 'BREAKFAST': return 'إفطار';
      case 'LUNCH': return 'غداء';
      case 'DINNER': return 'عشاء';
      case 'SNACK': return 'وجبة خفيفة';
      case 'SUHOOR': return 'سحور';
      case 'IFTAR': return 'إفطار رمضان';
      default: return 'وجبة';
    }
  };

  if (isLoading && meals.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2D6A4F" />
        <Text style={styles.loadingText}>جاري تحميل تاريخ الوجبات...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Dynamic ApiErrorBanner at top */}
      <ApiErrorBanner error={errorMsg} onRetry={fetchMealHistory} style={{ marginTop: 20 }} />

      <FlatList
        data={meals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        onRefresh={fetchMealHistory}
        refreshing={isLoading}
        renderItem={({ item }) => (
          <View style={styles.mealCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.mealCal}>{Math.round(item.totalCalories)} سعر</Text>
              <View style={styles.headerInfo}>
                <Text style={styles.mealType}>{getMealTypeAr(item.mealType)}</Text>
                <Text style={styles.mealDate}>
                  {new Date(item.loggedAt).toLocaleDateString('ar-EG', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Text>
              </View>
            </View>

            <View style={styles.itemsList}>
              {item.items?.map((sub: any, i: number) => (
                <Text key={i} style={styles.itemText}>
                  • {sub.foodItem?.nameAr || sub.portionNameAr} ({sub.portionGrams} جم)
                </Text>
              ))}
            </View>

            <View style={styles.macrosRow}>
              <View style={styles.macroBadge}>
                <Text style={styles.macroVal}>{Math.round(item.totalProtein)}g</Text>
                <Text style={styles.macroLbl}>بروتين</Text>
              </View>
              <View style={styles.macroBadge}>
                <Text style={styles.macroVal}>{Math.round(item.totalCarbs)}g</Text>
                <Text style={styles.macroLbl}>كارب</Text>
              </View>
              <View style={styles.macroBadge}>
                <Text style={styles.macroVal}>{Math.round(item.totalFat)}g</Text>
                <Text style={styles.macroLbl}>دهون</Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={60} color="#C0C0BC" />
            <Text style={styles.emptyText}>لم تسجل أي وجبات بعد.</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={() => router.push('/log-meal')}>
              <Text style={styles.emptyBtnText}>سجل وجبتك الأولى 🍽️</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/log-meal')}>
        <Text style={styles.fabText}>سجل وجبة جديدة +</Text>
      </TouchableOpacity>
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
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  mealCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
    paddingBottom: 10,
    marginBottom: 12,
  },
  headerInfo: {
    alignItems: 'flex-end',
  },
  mealType: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  mealDate: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
  },
  mealCal: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'bold',
    color: '#333',
  },
  itemsList: {
    marginBottom: 12,
    gap: 4,
  },
  itemText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
    textAlign: 'right',
  },
  macrosRow: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginTop: 8,
  },
  macroBadge: {
    backgroundColor: '#FAFAF7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    alignItems: 'center',
    minWidth: 60,
  },
  macroVal: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'bold',
    color: '#333',
  },
  macroLbl: {
    fontSize: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  emptyBtn: {
    backgroundColor: '#2D6A4F',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 8,
  },
  emptyBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    height: 54,
    backgroundColor: '#2D6A4F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  fabText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
  },
});
