// Connects the Gym dashboard screen to fetch workout schedule status, progression list,
// and training programs dynamically from the NestJS API using the useApi hook.
import React, { useState, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApi } from '../../src/hooks/useApi';
import { ApiErrorBanner } from '../../src/components/ApiErrorBanner';

export default function GymHubScreen() {
  const router = useRouter();
  const { get } = useApi();

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // States
  const [splits, setSplits] = useState<any[]>([]);
  const [recentProgressions, setRecentProgressions] = useState<any[]>([]);
  const [todayWorkout, setTodayWorkout] = useState<any>(null);

  const fetchGymDashboardData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [todayData, progressionsData, splitsData] = await Promise.all([
        get<any>('/gym/schedule/today'),
        get<any[]>('/gym/progression/all'),
        get<any[]>('/gym/splits')
      ]);

      if (todayData) setTodayWorkout(todayData);
      if (progressionsData) setRecentProgressions(progressionsData.slice(0, 5)); // show top 5
      if (splitsData) setSplits(splitsData);
    } catch (err: any) {
      setErrorMsg(err.messageAr || 'حدث خطأ أثناء تحميل بيانات التمرين');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchGymDashboardData();
    }, [])
  );

  if (isLoading && splits.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2D6A4F" />
        <Text style={styles.loadingText}>جاري تحميل بيانات التمرين...</Text>
      </View>
    );
  }

  // Determine schedule status visually: 'SETUP', 'REST', 'WORKOUT'
  let scheduleState: 'SETUP' | 'REST' | 'WORKOUT' = 'SETUP';
  if (todayWorkout) {
    if (todayWorkout.todayMessage === 'لم تقم بتفعيل جدول التمرين بعد') {
      scheduleState = 'SETUP';
    } else if (todayWorkout.isRestDay) {
      scheduleState = 'REST';
    } else {
      scheduleState = 'WORKOUT';
    }
  }

  return (
    <View style={styles.container}>
      <ApiErrorBanner error={errorMsg} onRetry={fetchGymDashboardData} style={{ marginTop: 20 }} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* TOP SECTION: Today's Workout Status */}
        <Text style={styles.sectionHeaderTitle}>تمرين اليوم 🏋️</Text>
        
        {scheduleState === 'SETUP' && (
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeader}>أنت لست ملتزماً بجدول حالياً</Text>
            <Text style={styles.cardDesc}>فعّل جدول تمارينك اليومية لتذكيرك وتتبع أوزانك أسبوعياً.</Text>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => router.push({ pathname: '/gym/schedule/setup', params: { splitId: 'ppl' } })}
            >
              <Text style={styles.actionBtnText}>إعداد وتفعيل الجدول ⚙️</Text>
            </TouchableOpacity>
          </View>
        )}

        {scheduleState === 'REST' && (
          <View style={[styles.sectionCard, styles.restCard]}>
            <View style={styles.restHeader}>
              <Ionicons name="sunny-outline" size={24} color="#888" />
              <Text style={styles.restTitle}>😴 النهارده يوم راحة واستشفاء</Text>
            </View>
            <Text style={styles.restDesc}>العضلات بتكبر وقت الراحة والنوم! اهتم بالأكل الصحي والمياه.</Text>
            {todayWorkout.tomorrowPreview && (
              <View style={styles.nextPreviewRow}>
                <Text style={styles.nextPreviewText}>تمرين الغد: {todayWorkout.tomorrowPreview} 🔙</Text>
              </View>
            )}
          </View>
        )}

        {scheduleState === 'WORKOUT' && todayWorkout.splitDay && (
          <View style={styles.sectionCard}>
            <View style={styles.workoutHeaderRow}>
              <View style={styles.workoutTitleCol}>
                <Text style={styles.workoutDayTitle}>{todayWorkout.splitDay.nameAr} 💪</Text>
                <Text style={styles.workoutDaySub}>
                  الأسبوع {todayWorkout.weekNumber || 1} • {todayWorkout.splitDay.descriptionAr || 'يوم تمرين'}
                </Text>
              </View>
              <View style={styles.activeSplitBadge}><Text style={styles.activeSplitBadgeText}>نشط</Text></View>
            </View>

            <View style={styles.musclesChipsRow}>
              {todayWorkout.splitDay.muscleGroups?.map((group: string, i: number) => (
                <View key={i} style={styles.muscleChip}>
                  <Text style={styles.muscleChipText}>{group}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => router.push({ pathname: '/gym/today', params: { title: todayWorkout.splitDay.nameAr } })}
            >
              <Text style={styles.actionBtnText}>ابدأ تسجيل تمرين اليوم 🚀</Text>
            </TouchableOpacity>

            <View style={styles.scheduleLinksRow}>
              <TouchableOpacity onPress={() => router.push('/gym/schedule/week-view')}>
                <Text style={styles.scheduleLinkText}>📅 جدول الأسبوع الكامل</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* MIDDLE SECTION: Progression Summary */}
        <View style={styles.progressionHeaderRow}>
          <TouchableOpacity onPress={() => router.push('/gym/progression')}>
            <Text style={styles.viewAllLink}>عرض الكل</Text>
          </TouchableOpacity>
          <Text style={styles.sectionHeaderTitle}>تقدمي الأخير في الأوزان 📈</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
          {recentProgressions.map((p, idx) => (
            <TouchableOpacity 
              key={p.exerciseId || idx} 
              style={styles.progCard}
              onPress={() => router.push({
                pathname: `/gym/progression/${p.exerciseId}`,
                params: { title: p.exerciseName }
              })}
            >
              <Text style={styles.progCardName}>{p.exerciseName}</Text>
              <Text style={styles.progCardWeight}>{p.currentWeight} كجم</Text>
              <View style={styles.gainBadge}>
                <Text style={styles.gainBadgeText}>زيادة {p.gain} 🚀</Text>
              </View>
            </TouchableOpacity>
          ))}
          {recentProgressions.length === 0 && (
            <View style={[styles.progCard, { width: 200, alignItems: 'center' }]}>
              <Text style={styles.progCardName}>لا يوجد تقدم مسجل بعد</Text>
            </View>
          )}
        </ScrollView>

        {/* BOTTOM SECTION: Splits & Supplements */}
        <Text style={styles.sectionHeaderTitle}>اكتشف برامج التدريب المتاحة 🔍</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
          {splits.map((split) => (
            <TouchableOpacity
              key={split.id}
              style={styles.splitCard}
              onPress={() => router.push({ pathname: '/gym/split/[id]', params: { id: split.id } })}
            >
              <Text style={styles.splitCardTitle}>{split.nameAr}</Text>
              
              <View style={styles.splitCardMeta}>
                <Text style={styles.splitCardMetaText}>
                  {split.daysPerWeek || split.days} أيام • مستوى {split.level === 'BEGINNER' ? 'مبتدئ' : split.level === 'INTERMEDIATE' ? 'متوسط' : 'متقدم'}
                </Text>
              </View>

              <View style={styles.goalChips}>
                {split.descriptionAr ? (
                  <View style={styles.goalChip}>
                    <Text style={styles.goalChipText}>{split.descriptionAr}</Text>
                  </View>
                ) : (
                  <View style={styles.goalChip}>
                    <Text style={styles.goalChipText}>برنامج تمرين</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Supplements Guide Shortcut */}
        <View style={[styles.sectionCard, { marginTop: 20 }]}>
          <Text style={styles.sectionTitle}>دليل الصحة والمكملات 💊</Text>
          <Text style={styles.shortcutDesc}>افحص دليل المكملات المعتمدة، جرعاتها وتفاعلاتها الدوائية الآمنة.</Text>
          
          <TouchableOpacity style={styles.shortcutBtn} onPress={() => router.push('/supplements')}>
            <Text style={styles.shortcutBtnText}>تصفح المكملات</Text>
            <Ionicons name="arrow-back" size={20} color="#2D6A4F" />
          </TouchableOpacity>
        </View>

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
  scrollContent: {
    padding: 20,
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginBottom: 12,
    marginTop: 10,
  },
  sectionCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  cardHeader: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
  },
  cardDesc: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    textAlign: 'right',
    lineHeight: 18,
    marginVertical: 10,
  },
  actionBtn: {
    height: 48,
    backgroundColor: '#2D6A4F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  restCard: {
    backgroundColor: '#F5F5F3',
  },
  restHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  restTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#555',
  },
  restDesc: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    textAlign: 'right',
    lineHeight: 18,
    marginVertical: 10,
  },
  nextPreviewRow: {
    backgroundColor: '#FFF',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  nextPreviewText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  workoutHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  workoutTitleCol: {
    alignItems: 'flex-end',
    flex: 1,
  },
  workoutDayTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  workoutDaySub: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
    textAlign: 'right',
  },
  activeSplitBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderColor: '#2D6A4F',
    borderWidth: 1,
  },
  activeSplitBadgeText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  musclesChipsRow: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginVertical: 12,
  },
  muscleChip: {
    backgroundColor: '#FAFAF7',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  muscleChipText: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
  },
  scheduleLinksRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0EE',
    paddingTop: 10,
  },
  scheduleLinkText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  progressionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 6,
  },
  viewAllLink: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#F4A261',
  },
  horizontalScroll: {
    gap: 12,
    paddingLeft: 4,
    paddingBottom: 12,
  },
  progCard: {
    width: 140,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 14,
    padding: 12,
    alignItems: 'flex-end',
  },
  progCardName: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
  },
  progCardWeight: {
    fontSize: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'bold',
    color: '#2D6A4F',
    marginVertical: 4,
  },
  gainBadge: {
    backgroundColor: '#FFF8E1',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  gainBadgeText: {
    fontSize: 9,
    fontFamily: 'Cairo_700Bold',
    color: '#E65100',
  },
  splitCard: {
    width: 220,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    alignItems: 'flex-end',
  },
  splitCardTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
  },
  splitCardMeta: {
    marginTop: 6,
  },
  splitCardMetaText: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
  },
  goalChips: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 12,
  },
  goalChip: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  goalChipText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginBottom: 8,
  },
  shortcutDesc: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    textAlign: 'right',
    lineHeight: 20,
    marginBottom: 12,
  },
  shortcutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 44,
    borderWidth: 1.5,
    borderColor: '#2D6A4F',
    borderRadius: 10,
    gap: 8,
  },
  shortcutBtnText: {
    color: '#2D6A4F',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
});
