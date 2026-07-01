import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Switch } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const ARABIC_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export default function ScheduleSetupScreen() {
  const router = useRouter();
  const { splitId } = useLocalSearchParams();

  const [step, setStep] = useState(1);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Pre-select suggest days based on standard 3/4/5/6 days splits
  // Default rest days (e.g., Friday [5] for 6 days, Fri/Sat [5,6] for 5 days)
  const [restDays, setRestDays] = useState<number[]>([5]); 
  
  const [notifyTime, setNotifyTime] = useState('08:00');
  const [notifyEnabled, setNotifyEnabled] = useState(true);

  const toggleRestDay = (dayIndex: number) => {
    if (restDays.includes(dayIndex)) {
      setRestDays(restDays.filter(d => d !== dayIndex));
    } else {
      setRestDays([...restDays, dayIndex]);
    }
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleStartSplit = async () => {
    const payload = {
      splitId: splitId || 'ppl',
      startDate: new Date(startDate).toISOString(),
      restDays,
      notifyTime,
      notifyEnabled
    };

    console.log('Sending schedule payload to API:', payload);
    // Simulate backend response and return to gym tab
    router.replace('/(tabs)/gym');
  };

  const renderSummaryDays = () => {
    const start = new Date(startDate);
    const elements = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const dayOfWeek = date.getDay();
      const isRest = restDays.includes(dayOfWeek);
      
      elements.push(
        <View key={i} style={styles.summaryRow}>
          <Text style={isRest ? styles.summaryRestType : styles.summaryWorkoutType}>
            {isRest ? 'يوم راحة 😴' : 'يوم تمرين نشط 💪'}
          </Text>
          <Text style={styles.summaryDateText}>
            {ARABIC_DAYS[dayOfWeek]}، {date.getDate()} {date.toLocaleString('ar-EG', { month: 'short' })}
          </Text>
        </View>
      );
    }
    return elements;
  };

  return (
    <View style={styles.container}>
      {/* Progress Indicator */}
      <View style={styles.progressWrapper}>
        <Text style={styles.progressText}>الخطوة {step} من ٤</Text>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${step * 25}%` }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* STEP 1: Start Date */}
        {step === 1 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>تحديد تاريخ البدء 📅</Text>
            <Text style={styles.subtitle}>متى بدأت أو تنوي البدء في تطبيق هذا السبليت؟</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>تاريخ البداية (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.textInput}
                value={startDate}
                onChangeText={setStartDate}
                placeholder="2026-06-29"
              />
            </View>
          </View>
        )}

        {/* STEP 2: Rest Days */}
        {step === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>تحديد أيام الراحة 😴</Text>
            <Text style={styles.subtitle}>اختر الأيام التي لا تتدرب فيها أسبوعياً للاستشفاء</Text>

            <View style={styles.daysGrid}>
              {ARABIC_DAYS.map((dayName, index) => {
                const isSelected = restDays.includes(index);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.dayCard, isSelected && styles.dayCardActive]}
                    onPress={() => toggleRestDay(index)}
                  >
                    <Text style={[styles.dayCardText, isSelected && styles.dayCardTextActive]}>
                      {dayName}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={18} color="#2D6A4F" style={styles.checkIcon} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* STEP 3: Alert Time */}
        {step === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>وقت التذكير بالتمرين ⏰</Text>
            <Text style={styles.subtitle}>متى تفضل أن نرسل لك تذكير التمرين اليومي؟</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ساعة التنبيه (مثال: 08:00)</Text>
              <TextInput
                style={styles.textInput}
                value={notifyTime}
                onChangeText={setNotifyTime}
                placeholder="08:00"
              />
            </View>

            <View style={styles.switchGroup}>
              <Text style={styles.switchLabel}>تفعيل التنبيهات اليومية</Text>
              <Switch value={notifyEnabled} onValueChange={setNotifyEnabled} trackColor={{ true: '#2D6A4F' }} />
            </View>
          </View>
        )}

        {/* STEP 4: Review */}
        {step === 4 && (
          <View style={styles.stepContainer}>
            <Text style={styles.title}>مراجعة الجدول النهائي 📋</Text>
            <Text style={styles.subtitle}>إليك تخطيط أول أسبوع لك في هذا البرنامج:</Text>

            <View style={styles.summaryCard}>
              {renderSummaryDays()}
            </View>
          </View>
        )}

      </ScrollView>

      {/* Footer Navigation */}
      <View style={styles.footer}>
        {step > 1 ? (
          <TouchableOpacity style={styles.secondaryButton} onPress={handlePrev}>
            <Text style={styles.secondaryButtonText}>السابق</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.secondaryButton} onPress={() => router.back()}>
            <Text style={styles.secondaryButtonText}>إلغاء</Text>
          </TouchableOpacity>
        )}

        {step < 4 ? (
          <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
            <Text style={styles.primaryButtonText}>التالي</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.primaryButton, { backgroundColor: '#F4A261' }]} onPress={handleStartSplit}>
            <Text style={styles.primaryButtonText}>ابدأ السبليت 🚀</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  progressWrapper: {
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 16,
  },
  progressText: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    marginBottom: 8,
    textAlign: 'right',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#E0E0DB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2D6A4F',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  stepContainer: {
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    textAlign: 'right',
    lineHeight: 20,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
    marginBottom: 8,
  },
  textInput: {
    height: 50,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 10,
    paddingHorizontal: 16,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  daysGrid: {
    gap: 10,
  },
  dayCard: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  dayCardActive: {
    borderColor: '#2D6A4F',
    backgroundColor: '#E8F5E9',
  },
  dayCardText: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  dayCardTextActive: {
    color: '#2D6A4F',
  },
  checkIcon: {
    marginRight: 6,
  },
  switchGroup: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginTop: 10,
  },
  switchLabel: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  summaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 16,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
  },
  summaryDateText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#333',
  },
  summaryWorkoutType: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  summaryRestType: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#888',
  },
  footer: {
    flexDirection: 'row',
    padding: 24,
    gap: 16,
    backgroundColor: '#FAFAF7',
    borderTopWidth: 1,
    borderTopColor: '#E0E0DB',
  },
  primaryButton: {
    flex: 1,
    height: 50,
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
  },
  secondaryButton: {
    flex: 1,
    height: 50,
    borderWidth: 1.5,
    borderColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#2D6A4F',
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
  },
});
