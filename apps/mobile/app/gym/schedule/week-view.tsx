import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Switch, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const ARABIC_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export default function WeekScheduleScreen() {
  const router = useRouter();

  // Mocked Schedule States
  const [currentWeek, setCurrentWeek] = useState(3);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Settings Form States
  const [notifyTime, setNotifyTime] = useState('08:00');
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const [restDays, setRestDays] = useState<number[]>([1, 5]); // Monday & Friday rest days

  const scheduleDays = [
    { date: "2026-06-29", dayNameAr: "الاثنين", workoutType: "راحة 😴", isRestDay: true, isToday: true, isCompleted: false, splitDayId: "rest" },
    { date: "2026-06-30", dayNameAr: "الثلاثاء", workoutType: "يوم الدفع 💪", isRestDay: false, isToday: false, isCompleted: true, splitDayId: "push" },
    { date: "2026-07-01", dayNameAr: "الأربعاء", workoutType: "يوم السحب 🔙", isRestDay: false, isToday: false, isCompleted: false, splitDayId: "pull" },
    { date: "2026-07-02", dayNameAr: "الخميس", workoutType: "يوم الأرجل 🦵", isRestDay: false, isToday: false, isCompleted: false, splitDayId: "legs" },
    { date: "2026-07-03", dayNameAr: "الجمعة", workoutType: "راحة 😴", isRestDay: true, isToday: false, isCompleted: false, splitDayId: "rest" },
    { date: "2026-07-04", dayNameAr: "السبت", workoutType: "يوم الدفع 💪", isRestDay: false, isToday: false, isCompleted: false, splitDayId: "push" },
    { date: "2026-07-05", dayNameAr: "الأحد", workoutType: "يوم السحب 🔙", isRestDay: false, isToday: false, isCompleted: false, splitDayId: "pull" },
  ];

  const handleDayPress = (day: any) => {
    if (!day.isRestDay) {
      router.push({
        pathname: '/gym/today',
        params: { splitDayId: day.splitDayId, title: day.workoutType }
      });
    }
  };

  const toggleRestDay = (dayIndex: number) => {
    if (restDays.includes(dayIndex)) {
      setRestDays(restDays.filter(d => d !== dayIndex));
    } else {
      setRestDays([...restDays, dayIndex]);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.settingsIcon} onPress={() => setIsSettingsOpen(!isSettingsOpen)}>
          <Ionicons name="settings-outline" size={24} color="#2D6A4F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>جدول أسبوعك 📅</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Settings Panel */}
        {isSettingsOpen && (
          <View style={styles.settingsCard}>
            <Text style={styles.settingsTitle}>إعدادات التذكير والتمرين ⚙️</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>وقت التذكير اليومي (HH:MM)</Text>
              <TextInput
                style={styles.textInput}
                value={notifyTime}
                onChangeText={setNotifyTime}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>تفعيل الإشعارات اليومية</Text>
              <Switch value={notifyEnabled} onValueChange={setNotifyEnabled} trackColor={{ true: '#2D6A4F' }} />
            </View>

            <Text style={styles.label}>تعديل أيام الراحة الأسبوعية</Text>
            <View style={styles.daysToggles}>
              {ARABIC_DAYS.map((name, index) => {
                const isActive = restDays.includes(index);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.miniDayCard, isActive && styles.miniDayCardActive]}
                    onPress={() => toggleRestDay(index)}
                  >
                    <Text style={[styles.miniDayText, isActive && styles.miniDayTextActive]}>
                      {name.substring(0, 3)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={styles.saveSettingsBtn} onPress={() => setIsSettingsOpen(false)}>
              <Text style={styles.saveSettingsBtnText}>حفظ الإعدادات</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Week navigation details */}
        <View style={styles.weekMetaRow}>
          <Text style={styles.weekNumberText}>الأسبوع {currentWeek} • سبليت PPL</Text>
          <Text style={styles.cycleInfo}>تنتهي الدورة الحالية خلال ٣ أسابيع</Text>
        </View>

        {/* 7 Day Grid */}
        <View style={styles.daysGrid}>
          {scheduleDays.map((day, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayRowCard,
                day.isRestDay ? styles.dayRowRest : styles.dayRowWorkout,
                day.isToday && styles.dayRowToday
              ]}
              onPress={() => handleDayPress(day)}
            >
              <View style={styles.dayRowLeft}>
                {day.isCompleted && (
                  <View style={styles.completedBadge}>
                    <Ionicons name="checkmark-circle" size={20} color="#2D6A4F" />
                  </View>
                )}
                {day.isToday && (
                  <View style={styles.todayBadge}>
                    <Text style={styles.todayBadgeText}>النهارده</Text>
                  </View>
                )}
              </View>

              <View style={styles.dayRowRight}>
                <Text style={styles.dayRowName}>{day.dayNameAr}</Text>
                <Text style={styles.dayRowType}>{day.workoutType}</Text>
              </View>
            </TouchableOpacity>
          ))}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
    backgroundColor: '#FFF',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  settingsIcon: {
    padding: 4,
  },
  scrollContent: {
    padding: 20,
  },
  weekMetaRow: {
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  weekNumberText: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  cycleInfo: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 4,
  },
  settingsCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  settingsTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    textAlign: 'right',
  },
  textInput: {
    height: 44,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  switchRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  switchLabel: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  daysToggles: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  miniDayCard: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    backgroundColor: '#FAFAF7',
  },
  miniDayCardActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  miniDayText: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  miniDayTextActive: {
    color: '#FFF',
  },
  saveSettingsBtn: {
    height: 40,
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  saveSettingsBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
  },
  daysGrid: {
    gap: 12,
  },
  dayRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  dayRowWorkout: {
    backgroundColor: '#FFF',
  },
  dayRowRest: {
    backgroundColor: '#F5F5F3',
  },
  dayRowToday: {
    borderColor: '#2D6A4F',
    borderWidth: 2,
  },
  dayRowRight: {
    alignItems: 'flex-end',
  },
  dayRowName: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  dayRowType: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 4,
  },
  dayRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayBadge: {
    backgroundColor: '#2D6A4F',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  todayBadgeText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#FFF',
  },
  completedBadge: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
