// Dynamic Home screen connected to the NestJS backend API using useApi hooks.
// Displays targets, consumed calories/macros, water tracker (with optimistic updates),
// Ramadan status, diabetes toggles, and today's workout day info dynamically.
import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApi } from '../../src/hooks/useApi';
import { ApiErrorBanner } from '../../src/components/ApiErrorBanner';
import { useApp } from '../../src/context/AppContext';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { get, post } = useApi();
  const { currentUser, refetchUser, showToast } = useApp();

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // States
  const [waterMl, setWaterMl] = useState(0);
  const [caloriesConsumed, setCaloriesConsumed] = useState(0);
  const [proteinConsumed, setProteinConsumed] = useState(0);
  const [carbsConsumed, setCarbsConsumed] = useState(0);
  const [fatConsumed, setFatConsumed] = useState(0);
  const [ironConsumed, setIronConsumed] = useState(0);

  const [recentMeals, setRecentMeals] = useState<any[]>([]);
  const [aiInsights, setAiInsights] = useState<string[]>([]);
  
  // Daily Targets (fetched dynamically)
  const [targets, setTargets] = useState({
    calories: 2000,
    protein: 140,
    carbs: 220,
    fat: 65,
    ironMg: 18,
    waterMl: 2000
  });

  const [workoutLogged, setWorkoutLogged] = useState(false);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);
  const [showRamadanCard, setShowRamadanCard] = useState(false);

  const fetchTodayData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      // 1. Refetch user profile details
      await refetchUser();

      // 2. Fetch targets, meals, water, ramadan and gym schedule in parallel
      const [targetsData, mealsData, waterData, ramadanData, gymData, insightsData] = await Promise.all([
        get<any>('/users/me/daily-targets'),
        get<any[]>('/meals/today'),
        get<any>('/water/today'),
        get<any>('/ramadan/status'),
        get<any>('/gym/schedule/today'),
        get<any>('/meals/insights')
      ]);

      // Set targets
      if (targetsData) setTargets(targetsData);

      // Set meals & sum up macros
      if (mealsData) {
        setRecentMeals(mealsData.slice(0, 3)); // show last 3
        let totalCal = 0;
        let totalProt = 0;
        let totalCarb = 0;
        let totalFat = 0;
        let totalIronVal = 0;

        mealsData.forEach((m: any) => {
          totalCal += m.totalCalories || 0;
          totalProt += m.totalProtein || 0;
          totalCarb += m.totalCarbs || 0;
          totalFat += m.totalFat || 0;
          totalIronVal += m.totalIron || 0;
        });

        setCaloriesConsumed(Math.round(totalCal));
        setProteinConsumed(Math.round(totalProt));
        setCarbsConsumed(Math.round(totalCarb));
        setFatConsumed(Math.round(totalFat));
        setIronConsumed(parseFloat(totalIronVal.toFixed(1)));
      }

      // Set water
      if (waterData) {
        setWaterMl(waterData.totalMl || 0);
      }

      // Set Ramadan
      if (ramadanData) {
        setShowRamadanCard(ramadanData.showRamadanUI);
      }

      // Set Gym Workout info
      if (gymData) {
        setTodayWorkout(gymData);
      }

      // Set AI insights
      if (insightsData && insightsData.insights) {
        setAiInsights(insightsData.insights);
      }
    } catch (err: any) {
      setErrorMsg(err.messageAr || 'حدث خطأ في تحميل بيانات اليوم');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTodayData();
    }, [])
  );

  const handleCupPress = async (index: number) => {
    // Optimistic UI updates: add exactly 250ml (1 cup)
    const prevWaterMl = waterMl;
    const addedMl = 250;
    setWaterMl(prev => prev + addedMl);
    showToast('تمت إضافة كوب ماء 💧', 'success');

    try {
      await post<any>('/water', {
        amountMl: addedMl,
        isRamadan: showRamadanCard
      });
    } catch (err: any) {
      // Revert optimistic state on API failure
      setWaterMl(prevWaterMl);
      showToast(err.messageAr || 'فشل تسجيل كوب الماء', 'error');
    }
  };

  const getMealTypeAr = (type: string) => {
    switch (type) {
      case 'BREAKFAST': return 'إفطار';
      case 'LUNCH': return 'غداء';
      case 'DINNER': return 'عشاء';
      case 'SUHOOR': return 'سحور';
      case 'IFTAR': return 'إفطار رمضان';
      default: return 'سناك';
    }
  };

  const waterCups = Math.min(8, Math.floor(waterMl / 250));

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2D6A4F" />
        <Text style={styles.loadingText}>جاري تحديث بيانات اليوم...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Red ApiErrorBanner positioned at the top of content */}
      <ApiErrorBanner error={errorMsg} onRetry={fetchTodayData} />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateText}>
              {new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>
            <Text style={styles.greetingText}>
              صباح الخير يا {currentUser?.nameAr || 'بطل'} 👋
            </Text>
          </View>
          <TouchableOpacity style={styles.notificationBtn} onPress={() => router.push('/(tabs)/more')}>
            <Ionicons name="notifications-outline" size={24} color="#2D6A4F" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* Calorie Ring Progress Card */}
        <View style={styles.calorieCard}>
          <Text style={styles.sectionTitle}>معدل السعرات اليومية 🎯</Text>
          <View style={styles.calorieContent}>
            <View style={styles.ringContainer}>
              <View style={styles.ringOuter}>
                <View style={styles.ringInner}>
                  <Text style={styles.ringNumber}>{caloriesConsumed}</Text>
                  <Text style={styles.ringSubtext}>سعر حراري</Text>
                </View>
              </View>
            </View>

            <View style={styles.calorieStats}>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>المتبقي:</Text>
                <Text style={[styles.statValue, { color: '#F4A261' }]}>
                  {Math.max(0, targets.calories - caloriesConsumed)} سعر
                </Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>الهدف اليومي:</Text>
                <Text style={styles.statValue}>{targets.calories} سعر</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${Math.min(100, (caloriesConsumed / targets.calories) * 100)}%` }]} />
              </View>
            </View>
          </View>
        </View>

        {/* Macros Progress Card */}
        <View style={styles.macrosCard}>
          <Text style={styles.sectionTitle}>توزيع الماكروز 🥑</Text>
          
          {/* Protein */}
          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={styles.macroName}>بروتين</Text>
              <Text style={styles.macroValue}>{proteinConsumed} / {targets.protein} جم</Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${Math.min(100, (proteinConsumed / targets.protein) * 100)}%`, backgroundColor: '#2D6A4F' }]} />
            </View>
          </View>

          {/* Carbs */}
          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={styles.macroName}>كربوهيدرات</Text>
              <Text style={styles.macroValue}>{carbsConsumed} / {targets.carbs} جم</Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${Math.min(100, (carbsConsumed / targets.carbs) * 100)}%`, backgroundColor: '#E9C46A' }]} />
            </View>
          </View>

          {/* Fat */}
          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={styles.macroName}>دهون</Text>
              <Text style={styles.macroValue}>{fatConsumed} / {targets.fat} جم</Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${Math.min(100, (fatConsumed / targets.fat) * 100)}%`, backgroundColor: '#F4A261' }]} />
            </View>
          </View>
        </View>

        {/* Dynamic Condition Card: Anemia (Iron) */}
        {currentUser?.anemiaMode && (
          <View style={styles.healthCard}>
            <Text style={styles.healthTitle}>مؤشر الحديد (وضع الأنيميا) 🩸</Text>
            <View style={styles.healthBody}>
              <View style={styles.macroInfo}>
                <Text style={styles.healthText}>معدل الحديد المستهلك اليوم:</Text>
                <Text style={styles.macroValue}>{ironConsumed} / {targets.ironMg} ملجم</Text>
              </View>
              <View style={styles.macroBarBg}>
                <View style={[styles.macroBarFill, { width: `${Math.min(100, (ironConsumed / targets.ironMg) * 100)}%`, backgroundColor: '#D90429' }]} />
              </View>
              {aiInsights.some(tip => tip.includes('حديد') || tip.includes('الحديد')) ? (
                <Text style={styles.healthTip}>
                  💡 {aiInsights.find(tip => tip.includes('حديد') || tip.includes('الحديد'))}
                </Text>
              ) : (
                <Text style={styles.healthTip}>💡 نصيحة: أضف الليمون لوجبتك القادمة لزيادة امتصاص الحديد غير الهيمي.</Text>
              )}
            </View>
          </View>
        )}

        {/* Dynamic Condition Card: Diabetes */}
        {currentUser?.diabetesMode && (
          <View style={styles.healthCard}>
            <Text style={styles.healthTitle}>وضع السكري المساعد 🩺</Text>
            {aiInsights.some(tip => tip.includes('سكري') || tip.includes('السكري')) ? (
              <Text style={[styles.healthTip, { color: '#E65100', marginBottom: 8 }]}>
                ⚠️ {aiInsights.find(tip => tip.includes('سكري') || tip.includes('السكري'))}
              </Text>
            ) : (
              <Text style={styles.healthTip}>💡 ينصح بتوزيع نشوياتك بالتساوي على مدار اليوم لتفادي طفرات سكر الدم.</Text>
            )}
            <View style={styles.diabetesRow}>
              <View style={styles.sugarBlock}>
                <Text style={styles.sugarTime}>قبل الوجبة</Text>
                <Text style={styles.sugarVal}>5.4</Text>
                <Text style={styles.sugarUnit}>Mmol/L</Text>
              </View>
              <View style={styles.sugarBlock}>
                <Text style={styles.sugarTime}>صائم</Text>
                <Text style={[styles.sugarVal, { color: '#E9C46A' }]}>6.2</Text>
                <Text style={styles.sugarUnit}>Mmol/L</Text>
              </View>
            </View>
          </View>
        )}

        {/* Dynamic Condition Card: Ramadan Tracker */}
        {showRamadanCard && (
          <View style={styles.ramadanCard}>
            <View style={styles.ramadanHeader}>
              <Text style={styles.ramadanTitle}>رمضان مبارك 🌙</Text>
              <Text style={styles.countdown}>إفطارك قريب!</Text>
            </View>
            <Text style={styles.ramadanSubtitle}>متابعة جدول الصيام والمأكولات الموصى بها في السحور والإفطار</Text>

            <View style={styles.prayerTimesGrid}>
              <View style={styles.prayerTime}>
                <Text style={styles.prayerName}>الفجر (إمساك)</Text>
                <Text style={styles.prayerTimeVal}>04:05 AM</Text>
              </View>
              <View style={styles.prayerTimeActive}>
                <Text style={styles.prayerNameActive}>المغرب (إفطار)</Text>
                <Text style={styles.prayerTimeValActive}>07:05 PM</Text>
              </View>
              <View style={styles.prayerTime}>
                <Text style={styles.prayerName}>العشاء (تراويح)</Text>
                <Text style={styles.prayerTimeVal}>08:35 PM</Text>
              </View>
            </View>
          </View>
        )}

        {/* Water Intake Tracker */}
        <View style={styles.waterCard}>
          <Text style={styles.sectionTitle}>متابعة المياه 💧</Text>
          <Text style={styles.waterSubtitle}>{waterMl} مل / {targets.waterMl} مل</Text>
          <View style={styles.cupsContainer}>
            {Array.from({ length: 8 }).map((_, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.cupIcon, index < waterCups && styles.cupIconActive]}
                onPress={() => handleCupPress(index)}
              >
                <Ionicons
                  name={index < waterCups ? "water" : "water-outline"}
                  size={28}
                  color={index < waterCups ? "#2D6A4F" : "#A0A09C"}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Today's Workout Card */}
        {todayWorkout && !todayWorkout.isRestDay && todayWorkout.splitDay && (
          <View style={styles.workoutCard}>
            <View style={styles.workoutHeader}>
              <Ionicons name="barbell" size={24} color="#2D6A4F" />
              <Text style={styles.workoutTitle}>تمرين اليوم 🏋️</Text>
            </View>
            <View style={{ alignItems: 'flex-end', marginTop: 8 }}>
              <Text style={styles.workoutName}>{todayWorkout.todayMessage}</Text>
              <Text style={{ fontSize: 12, color: '#888', fontFamily: 'NotoSansArabic_400Regular', marginTop: 2 }}>
                الأسبوع {todayWorkout.weekNumber || 1} • سبليت نشط
              </Text>
              {workoutLogged ? (
                <View style={[styles.workoutCompleted, { marginTop: 12, alignSelf: 'center' }]}>
                  <Ionicons name="checkmark-circle" size={24} color="#2D6A4F" style={{ marginLeft: 8 }} />
                  <Text style={styles.completedText}>تم تسجيل التمرين اليوم بنجاح! 🎉</Text>
                </View>
              ) : (
                <TouchableOpacity 
                  style={[styles.logWorkoutBtn, { width: '100%', marginTop: 12 }]} 
                  onPress={() => router.push({ pathname: '/gym/today', params: { title: todayWorkout.splitDay?.nameAr || 'تمرين اليوم' } })}
                >
                  <Text style={styles.logWorkoutBtnText}>ابدأ تسجيل تمرين اليوم 🚀</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Rest Day Workout Card */}
        {todayWorkout && todayWorkout.isRestDay && (
          <View style={[styles.workoutCard, { backgroundColor: '#F8F9FA', borderColor: '#E2E8F0' }]}>
            <View style={styles.workoutHeader}>
              <Ionicons name="sunny-outline" size={24} color="#E2E8F0" />
              <Text style={styles.workoutTitle}>يوم راحة واستشفاء 😴</Text>
            </View>
            <View style={{ alignItems: 'flex-end', marginTop: 8 }}>
              <Text style={styles.workoutName}>{todayWorkout.todayMessage || 'اليوم راحة'}</Text>
              {todayWorkout.tomorrowPreview && (
                <Text style={{ fontSize: 12, color: '#666', fontFamily: 'NotoSansArabic_400Regular', marginTop: 4 }}>
                  {todayWorkout.tomorrowPreview}
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Recent Meals List */}
        <View style={styles.recentMealsCard}>
          <Text style={styles.sectionTitle}>الوجبات الأخيرة اليوم 🍽️</Text>
          {recentMeals.map((meal) => (
            <View key={meal.id} style={styles.mealItem}>
              <View style={styles.mealInfo}>
                <Text style={styles.mealName}>
                  {meal.items?.map((it: any) => it.foodItem?.nameAr || it.portionNameAr).join(' و ') || 'وجبة مخصصة'}
                </Text>
                <Text style={styles.mealTime}>
                  {getMealTypeAr(meal.mealType)} • {new Date(meal.loggedAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
              <Text style={styles.mealCal}>{Math.round(meal.totalCalories)} سعر</Text>
            </View>
          ))}
          {recentMeals.length === 0 && (
            <Text style={styles.noMealsText}>لم تقم بتسجيل أي وجبة بعد اليوم</Text>
          )}
        </View>

        {/* Safe Margin spacing at bottom */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/log-meal')}>
        <Ionicons name="add" size={32} color="#FAFAF7" />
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
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 12,
  },
  scrollContainer: {
    padding: 20,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 20,
  },
  dateText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    textAlign: 'right',
  },
  greetingText: {
    fontSize: 22,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginTop: 4,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    backgroundColor: '#FFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  notificationDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F4A261',
  },
  calorieCard: {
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
    marginBottom: 12,
  },
  calorieContent: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 16,
  },
  ringContainer: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 8,
    borderColor: '#EAF5F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringNumber: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  ringSubtext: {
    fontSize: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 2,
  },
  calorieStats: {
    flex: 1,
    alignItems: 'flex-end',
  },
  statRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  statLabel: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
  },
  statValue: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  progressBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: '#FAFAF7',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2D6A4F',
  },
  macrosCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  macroRow: {
    marginBottom: 12,
  },
  macroInfo: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  macroName: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#555',
  },
  macroValue: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#777',
  },
  macroBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: '#FAFAF7',
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  macroBarFill: {
    height: '100%',
  },
  healthCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  healthTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#D90429',
    textAlign: 'right',
    marginBottom: 12,
  },
  healthBody: {
    gap: 8,
  },
  healthText: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
  },
  healthTip: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    textAlign: 'right',
    backgroundColor: '#FAFAF7',
    padding: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  diabetesRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    gap: 16,
    marginTop: 8,
  },
  sugarBlock: {
    flex: 1,
    backgroundColor: '#FAFAF7',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 12,
    alignItems: 'center',
  },
  sugarTime: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  sugarVal: {
    fontSize: 22,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    marginVertical: 4,
  },
  sugarUnit: {
    fontSize: 9,
    color: '#888',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  ramadanCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  ramadanHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ramadanTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  countdown: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#F4A261',
  },
  ramadanSubtitle: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    textAlign: 'right',
    marginTop: 4,
    marginBottom: 12,
  },
  prayerTimesGrid: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  prayerTime: {
    flex: 1,
    backgroundColor: '#FAFAF7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 8,
    alignItems: 'center',
  },
  prayerTimeActive: {
    flex: 1,
    backgroundColor: '#EAF5F0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2D6A4F',
    padding: 8,
    alignItems: 'center',
  },
  prayerName: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  prayerNameActive: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  prayerTimeVal: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    marginTop: 4,
  },
  prayerTimeValActive: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    marginTop: 4,
  },
  waterCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  waterSubtitle: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    textAlign: 'right',
    marginBottom: 12,
  },
  cupsContainer: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  cupIcon: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  cupIconActive: {
    backgroundColor: '#EAF5F0',
    borderColor: '#2D6A4F',
  },
  workoutCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  workoutHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  workoutTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  workoutName: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    marginTop: 8,
  },
  workoutCompleted: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#EAF5F0',
    padding: 10,
    borderRadius: 10,
    borderColor: '#2D6A4F',
    borderWidth: 1,
  },
  completedText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  logWorkoutBtn: {
    backgroundColor: '#2D6A4F',
    height: 44,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logWorkoutBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
  },
  recentMealsCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  mealItem: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
  },
  mealInfo: {
    alignItems: 'flex-end',
    flex: 1,
    marginLeft: 12,
  },
  mealName: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  mealTime: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
  },
  mealCal: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#F4A261',
  },
  noMealsText: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    textAlign: 'center',
    paddingVertical: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2D6A4F',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 999,
  },
});
