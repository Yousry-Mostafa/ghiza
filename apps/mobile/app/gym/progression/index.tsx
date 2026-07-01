import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function ProgressionIndexScreen() {
  const router = useRouter();

  // Mock progressions database
  const progressions = [
    { exerciseId: "ex1", exerciseName: "بنش بريس بالبار", muscle: "صدر", startingWeight: 60, currentWeight: 80, predictedWeight: 95, gain: 20, weeks: 8 },
    { exerciseId: "ex3", exerciseName: "أوفرهيد برس بالبار", muscle: "كتف أمامي", startingWeight: 40, currentWeight: 50, predictedWeight: 62.5, gain: 10, weeks: 6 },
    { exerciseId: "deadlift", exerciseName: "ديدليفت بالبار", muscle: "ظهر", startingWeight: 100, currentWeight: 120, predictedWeight: 145, gain: 20, weeks: 8 }
  ];

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>تقدمي في الأوزان 📈</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Overall Statistics Cards */}
        <View style={styles.statsCard}>
          <Text style={styles.statsCardTitle}>حصاد التطور والنمو 💪</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBlock}>
              <Text style={styles.statVal}>١٥</Text>
              <Text style={styles.statLabel}>تمرين مسجل</Text>
            </View>
            <View style={styles.statBlock}>
              <Text style={styles.statVal}>٣٢</Text>
              <Text style={styles.statLabel}>جلسة كاملة</Text>
            </View>
            <View style={styles.statBlock}>
              <Text style={styles.statVal}>+١.٢كجم</Text>
              <Text style={styles.statLabel}>معدل الزيادة أسبوعياً</Text>
            </View>
          </View>
          <View style={styles.bestRecordRow}>
            <Text style={styles.bestRecordText}>أفضل رقم مسجل: ديدليفت ١٢٠ كجم 🏆</Text>
          </View>
        </View>

        {/* Exercises list */}
        <Text style={styles.sectionTitle}>معدلات القوة والتوقعات للأجهزة:</Text>

        {progressions.map((prog) => {
          // Progress ratio between starting (0%) and predicted (100%)
          const currentProgressRatio = ((prog.currentWeight - prog.startingWeight) / (prog.predictedWeight - prog.startingWeight)) * 100;

          return (
            <TouchableOpacity
              key={prog.exerciseId}
              style={styles.progCard}
              onPress={() => router.push({
                pathname: `/gym/progression/${prog.exerciseId}`,
                params: { title: prog.exerciseName }
              })}
            >
              <View style={styles.cardHeader}>
                <View style={styles.muscleBadge}><Text style={styles.muscleText}>{prog.muscle}</Text></View>
                <Text style={styles.exerciseNameText}>{prog.exerciseName}</Text>
              </View>

              {/* Progress Bar visual indicator */}
              <View style={styles.progressSection}>
                <View style={styles.progressLabelRow}>
                  <Text style={styles.progLabel}>متوقع (سنة): {prog.predictedWeight}kg</Text>
                  <Text style={styles.progLabelActive}>الآن: {prog.currentWeight}kg</Text>
                  <Text style={styles.progLabel}>البداية: {prog.startingWeight}kg</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${Math.min(100, Math.max(10, currentProgressRatio))}%` }]} />
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.gainText}>زيادة +{prog.gain} كجم في {prog.weeks} أسابيع</Text>
                <View style={styles.detailsRow}>
                  <Text style={styles.detailsText}>تفاصيل التحليلات والمستقبل</Text>
                  <Ionicons name="chevron-back" size={14} color="#2D6A4F" />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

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
  statsCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 16,
    marginBottom: 24,
  },
  statsCardTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    gap: 8,
  },
  statBlock: {
    flex: 1,
    backgroundColor: '#FAFAF7',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 12,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'bold',
    color: '#2D6A4F',
  },
  statLabel: {
    fontSize: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  bestRecordRow: {
    backgroundColor: '#FFF8E1',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  bestRecordText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#E65100',
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
    marginBottom: 16,
  },
  progCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseNameText: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  muscleBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  muscleText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  progressSection: {
    marginVertical: 14,
  },
  progressLabelRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progLabel: {
    fontSize: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  progLabelActive: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E0E0DB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2D6A4F',
  },
  cardFooter: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F0EE',
    paddingTop: 10,
  },
  gainText: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailsText: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
});
