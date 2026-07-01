// Dynamic Active Workout Session screen connected end-to-end to the NestJS API.
// Starts a session via POST /gym/session/start, displays list of active exercises,
// logs individual sets via POST /gym/session/:sessionId/log-exercise, and completes the workout.
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Switch, Modal, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApi } from '../../src/hooks/useApi';
import { ApiErrorBanner } from '../../src/components/ApiErrorBanner';
import { useApp } from '../../src/context/AppContext';

interface SessionExercise {
  id: string;
  nameAr: string;
  muscleGroup: string;
  sets: number;
  repsOrStyle: string;
  lastLoggedWeight?: number | null;
  lastLoggedReps?: number | null;
  isLogged: boolean;
  loggedWeight?: number;
  isPR?: boolean;
  prediction?: number;
}

export default function TodayWorkoutScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { title } = useLocalSearchParams();
  const { get, post } = useApi();
  const { showToast } = useApp();

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Session States
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [exercises, setExercises] = useState<SessionExercise[]>([]);
  const [totalVolume, setTotalVolume] = useState(0);

  // Form states per exercise
  const [weightVals, setWeightVals] = useState<Record<string, string>>({});
  const [repsVals, setRepsVals] = useState<Record<string, string>>({});
  const [setsVals, setSetsVals] = useState<Record<string, number>>({});
  const [failureToggles, setFailureToggles] = useState<Record<string, boolean>>({});
  const [rpeVals, setRpeVals] = useState<Record<string, number>>({});
  const [notesVals, setNotesVals] = useState<Record<string, string>>({});

  // Completion Modal States
  const [isCompletedModalOpen, setIsCompletedModalOpen] = useState(false);
  const [energyRating, setEnergyRating] = useState(4);
  const [sessionNotes, setSessionNotes] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  // Initialize workout session on mount
  const initializeWorkout = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      // 1. Fetch today's schedule splitDay info
      const todaySchedule = await get<any>('/gym/schedule/today');
      if (!todaySchedule || todaySchedule.isRestDay || !todaySchedule.splitDay) {
        throw new Error('لا يوجد يوم تمرين مجدول اليوم - يمكنك التسجيل من شاشة الجداول');
      }

      // 2. Start session
      const startRes = await post<any>('/gym/session/start', {
        splitDayId: todaySchedule.splitDay.id,
      });

      if (startRes && startRes.session) {
        setSessionId(startRes.session.id);
        
        // Map exercise list
        const mapped: SessionExercise[] = (startRes.exercises || []).map((ex: any) => {
          // Initialize form controls defaults
          setSetsVals(prev => ({ ...prev, [ex.id]: ex.sets || 3 }));
          setFailureToggles(prev => ({ ...prev, [ex.id]: false }));
          setRpeVals(prev => ({ ...prev, [ex.id]: 8 }));

          // Initialize weight input to last log or a safe default
          if (ex.lastLoggedWeight) {
            setWeightVals(prev => ({ ...prev, [ex.id]: String(ex.lastLoggedWeight) }));
          }
          if (ex.lastLoggedReps) {
            setRepsVals(prev => ({ ...prev, [ex.id]: String(ex.lastLoggedReps) }));
          }

          return {
            id: ex.id,
            nameAr: ex.nameAr,
            muscleGroup: ex.muscleGroup,
            sets: ex.sets || 3,
            repsOrStyle: ex.repsOrStyle || '8-12 عدات',
            lastLoggedWeight: ex.lastLoggedWeight,
            lastLoggedReps: ex.lastLoggedReps,
            isLogged: false
          };
        });

        setExercises(mapped);
      }
    } catch (err: any) {
      setErrorMsg(err.messageAr || 'حدث خطأ أثناء تشغيل جلسة التمرين اليوم');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initializeWorkout();
  }, []);

  const handleIncrementSets = (exId: string) => {
    setSetsVals(prev => ({ ...prev, [exId]: (prev[exId] || 3) + 1 }));
  };

  const handleDecrementSets = (exId: string) => {
    setSetsVals(prev => ({ ...prev, [exId]: Math.max(1, (prev[exId] || 3) - 1) }));
  };

  const logExerciseWeight = async (exId: string) => {
    if (!sessionId) return;
    const weight = parseFloat(weightVals[exId] || '0');
    const reps = parseInt(repsVals[exId] || '0');
    const sets = setsVals[exId] || 3;
    const rpe = rpeVals[exId] || 8;
    const toFailure = failureToggles[exId] || false;
    const notes = notesVals[exId] || '';

    if (weight <= 0 || reps <= 0) {
      Alert.alert('خطأ', 'يرجى إدخال الوزن والعدات بشكل صحيح');
      return;
    }

    try {
      const res = await post<any>(`/gym/session/${sessionId}/log-exercise`, {
        exerciseId: exId,
        weightKg: weight,
        reps,
        sets,
        toFailure,
        rpe,
        notes
      });

      // Update exercise locally
      setExercises(prev =>
        prev.map(ex => {
          if (ex.id === exId) {
            return {
              ...ex,
              isLogged: true,
              loggedWeight: weight,
              isPR: res?.personalRecord || false,
              prediction: res?.newPredictions?.week4 || Math.round(weight * 1.08)
            };
          }
          return ex;
        })
      );

      // Add to session total volume
      const addedVol = weight * reps * sets;
      setTotalVolume(prev => prev + addedVol);
      showToast('تم تسجيل أوزان التمرين بنجاح 💪', 'success');

    } catch (err: any) {
      Alert.alert('فشل حفظ الرفع ⚠️', err.messageAr || 'تعذر إرسال بيانات الرفع للسرير');
    }
  };

  const triggerCompletion = () => {
    setIsCompletedModalOpen(true);
    setShowConfetti(true);
  };

  const saveWorkout = async () => {
    if (!sessionId) return;
    try {
      await post(`/gym/session/${sessionId}/complete`, {
        energy: energyRating,
        notes: sessionNotes
      });

      showToast('تم إنهاء التمرين وحفظ التقدم بنجاح! 🏆', 'success');
      setIsCompletedModalOpen(false);
      router.replace('/(tabs)/gym');
    } catch (err: any) {
      Alert.alert('خطأ ⚠️', err.messageAr || 'فشل حفظ اكتمال التمرين');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2D6A4F" />
        <Text style={styles.loadingText}>جاري تهيئة جلسة التمرين...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{title || "تمرين اليوم 🏋️"}</Text>
          <Text style={styles.headerSubtitle}>تسجيل الأوزان اليومية والعدادات</Text>
        </View>
      </View>

      <ApiErrorBanner error={errorMsg} onRetry={initializeWorkout} style={{ marginHorizontal: 20, marginTop: 10 }} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Confetti Simulator Notification Banner */}
        {showConfetti && (
          <View style={styles.confettiBanner}>
            <Text style={styles.confettiText}>🎉 عاش يا بطل! كملت تمرينك بنجاح 🎉</Text>
          </View>
        )}

        <Text style={styles.listHeader}>تمارين الجلسة اليومية:</Text>

        {/* Exercises logger list */}
        {exercises.map((ex) => (
          <View key={ex.id} style={styles.exerciseCard}>
            
            {/* Main Title Row */}
            <View style={styles.exerciseHeader}>
              <View style={styles.headerLeft}>
                <View style={styles.muscleBadge}><Text style={styles.muscleText}>{ex.muscleGroup}</Text></View>
              </View>
              <View style={styles.headerRight}>
                <Text style={styles.exerciseName}>{ex.nameAr}</Text>
                <Text style={styles.exerciseGoal}>{ex.sets} مجاميع × {ex.repsOrStyle}</Text>
              </View>
            </View>

            {/* Gray last log info */}
            {ex.lastLoggedWeight ? (
              <View style={styles.lastLogContainer}>
                <Text style={styles.lastLogText}>آخر أداء مسجل: {ex.lastLoggedWeight} كجم × {ex.lastLoggedReps || 8} عدات</Text>
              </View>
            ) : (
              <View style={styles.lastLogContainer}>
                <Text style={styles.lastLogText}>أول تسجيل لهذا التمرين</Text>
              </View>
            )}

            {ex.isLogged ? (
              <View style={styles.loggedConfirmCard}>
                <Ionicons name="checkmark-circle" size={24} color="#2D6A4F" />
                <View style={styles.loggedTexts}>
                  <Text style={styles.loggedWeightText}>تم تسجيل: {ex.loggedWeight} كجم</Text>
                  {ex.prediction && (
                    <Text style={styles.predictionText}>بعد شهر متوقع لـ 1RM: {ex.prediction} كجم</Text>
                  )}
                  {ex.isPR && (
                    <View style={styles.prBadge}>
                      <Text style={styles.prBadgeText}>🏆 رقم قياسي جديد!</Text>
                    </View>
                  )}
                </View>
              </View>
            ) : (
              <View style={styles.inputContainer}>
                {/* Weights / Reps Inputs */}
                <View style={styles.rowInputs}>
                  <View style={styles.inputFieldWrapper}>
                    <Text style={styles.inputLabel}>الوزن</Text>
                    <View style={styles.textInputWithLabel}>
                      <TextInput
                        style={styles.numericInput}
                        keyboardType="numeric"
                        placeholder="60"
                        value={weightVals[ex.id] || ''}
                        onChangeText={(txt) => setWeightVals({ ...weightVals, [ex.id]: txt })}
                      />
                      <Text style={styles.inputUnit}>كجم</Text>
                    </View>
                  </View>

                  <View style={styles.inputFieldWrapper}>
                    <Text style={styles.inputLabel}>التكرار (العدات)</Text>
                    <View style={styles.textInputWithLabel}>
                      <TextInput
                        style={styles.numericInput}
                        keyboardType="numeric"
                        placeholder="8"
                        value={repsVals[ex.id] || ''}
                        onChangeText={(txt) => setRepsVals({ ...repsVals, [ex.id]: txt })}
                      />
                      <Text style={styles.inputUnit}>عدات</Text>
                    </View>
                  </View>
                </View>

                {/* Sets stepper and Failure switch */}
                <View style={styles.stepperRow}>
                  <View style={styles.stepperWrapper}>
                    <Text style={styles.inputLabel}>المجاميع</Text>
                    <View style={styles.setsStepper}>
                      <TouchableOpacity style={styles.stepBtn} onPress={() => handleDecrementSets(ex.id)}>
                        <Ionicons name="remove" size={16} color="#2D6A4F" />
                      </TouchableOpacity>
                      <Text style={styles.stepperVal}>{setsVals[ex.id] || 3}</Text>
                      <TouchableOpacity style={styles.stepBtn} onPress={() => handleIncrementSets(ex.id)}>
                        <Ionicons name="add" size={16} color="#2D6A4F" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.switchWrapper}>
                    <Text style={styles.inputLabel}>حتى الفشل العضلي</Text>
                    <Switch
                      value={failureToggles[ex.id] || false}
                      onValueChange={(val) => setFailureToggles({ ...failureToggles, [ex.id]: val })}
                      trackColor={{ true: '#2D6A4F' }}
                    />
                  </View>
                </View>

                {/* RPE selectors (optional) */}
                <View style={styles.rpeWrapper}>
                  <Text style={styles.inputLabel}>مستوى الجهد البدني (RPE): {rpeVals[ex.id] || 8}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rpeScroll}>
                    {Array.from({ length: 10 }).map((_, i) => {
                      const num = i + 1;
                      const isSelected = rpeVals[ex.id] === num;
                      return (
                        <TouchableOpacity
                          key={num}
                          style={[styles.rpeBubble, isSelected && styles.rpeBubbleActive]}
                          onPress={() => setRpeVals({ ...rpeVals, [ex.id]: num })}
                        >
                          <Text style={[styles.rpeText, isSelected && styles.rpeTextActive]}>{num}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>

                {/* Single line notes */}
                <TextInput
                  style={styles.notesInput}
                  placeholder="ملاحظات التمرين (مثال: الأداء كان سهل...)"
                  placeholderTextColor="#888"
                  value={notesVals[ex.id] || ''}
                  onChangeText={(txt) => setNotesVals({ ...notesVals, [ex.id]: txt })}
                />

                <TouchableOpacity style={styles.logBtn} onPress={() => logExerciseWeight(ex.id)}>
                  <Text style={styles.logBtnText}>سجل التمرين 📝</Text>
                </TouchableOpacity>
              </View>
            )}

          </View>
        ))}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Floating Bottom volume and completion bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.volumeBlock}>
          <Text style={styles.volumeLabel}>الحجم الكلي المسجل:</Text>
          <Text style={styles.volumeVal}>{totalVolume.toLocaleString()} كجم</Text>
        </View>
        <TouchableOpacity style={styles.completeBtn} onPress={triggerCompletion}>
          <Text style={styles.completeBtnText}>خلصت التمرين 🏁</Text>
        </TouchableOpacity>
      </View>

      {/* Session Completion Details Modal */}
      <Modal
        visible={isCompletedModalOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsCompletedModalOpen(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🎉 مبروك اكتمال التمرين يا بطل! 🎉</Text>
            
            <View style={styles.summaryMetaRow}>
              <Text style={styles.summaryMetaText}>الحجم الكلي للرفعات: {totalVolume.toLocaleString()} كجم</Text>
            </View>

            {/* Energy Slider */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>مستوى طاقتك بعد التمرين (1-5)</Text>
              <View style={styles.starsRow}>
                {Array.from({ length: 5 }).map((_, i) => {
                  const rate = i + 1;
                  const isGold = energyRating >= rate;
                  return (
                    <TouchableOpacity key={rate} onPress={() => setEnergyRating(rate)}>
                      <Ionicons name={isGold ? "star" : "star-outline"} size={32} color={isGold ? "#E9C46A" : "#C0C0BC"} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ملاحظات عامة حول التمرين</Text>
              <TextInput
                style={[styles.textInput, { height: 80 }]}
                multiline
                placeholder="أضف أي ملاحظات إضافية..."
                value={sessionNotes}
                onChangeText={setSessionNotes}
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={saveWorkout}>
              <Text style={styles.saveBtnText}>حفظ التمرين والخروج</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
    backgroundColor: '#FFF',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  confettiBanner: {
    backgroundColor: '#E8F5E9',
    borderColor: '#2D6A4F',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  confettiText: {
    color: '#2D6A4F',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  listHeader: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
    marginBottom: 16,
  },
  exerciseCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
    padding: 16,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  headerLeft: {
    justifyContent: 'center',
  },
  exerciseName: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  exerciseGoal: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 2,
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
  lastLogContainer: {
    backgroundColor: '#FAFAF7',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'flex-end',
    marginVertical: 10,
  },
  lastLogText: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  loggedConfirmCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderColor: '#2D6A4F',
    borderWidth: 1,
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  loggedTexts: {
    flex: 1,
    alignItems: 'flex-end',
  },
  loggedWeightText: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  predictionText: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 2,
  },
  prBadge: {
    backgroundColor: '#FFE082',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  prBadgeText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#E65100',
  },
  inputContainer: {
    gap: 12,
    marginTop: 8,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  inputFieldWrapper: {
    flex: 1,
    gap: 6,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    textAlign: 'right',
  },
  textInputWithLabel: {
    flexDirection: 'row',
    height: 44,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 10,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  numericInput: {
    flex: 1,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#333',
  },
  inputUnit: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  stepperWrapper: {
    flex: 1.2,
    gap: 6,
  },
  switchWrapper: {
    flex: 1,
    alignItems: 'flex-end',
    gap: 6,
  },
  setsStepper: {
    flexDirection: 'row',
    height: 44,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 10,
    backgroundColor: '#FAFAF7',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  stepperVal: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'bold',
    color: '#333',
  },
  rpeWrapper: {
    gap: 6,
  },
  rpeScroll: {
    flexDirection: 'row-reverse',
    gap: 8,
  },
  rpeBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rpeBubbleActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  rpeText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#666',
  },
  rpeTextActive: {
    color: '#FFF',
  },
  notesInput: {
    height: 44,
    backgroundColor: '#FAFAF7',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    paddingHorizontal: 12,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
    fontSize: 13,
  },
  logBtn: {
    height: 44,
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  logBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0DB',
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  volumeBlock: {
    alignItems: 'flex-end',
  },
  volumeLabel: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  volumeVal: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'bold',
    color: '#2D6A4F',
    marginTop: 2,
  },
  completeBtn: {
    backgroundColor: '#F4A261',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  completeBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    gap: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'center',
  },
  summaryMetaRow: {
    alignItems: 'center',
  },
  summaryMetaText: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    textAlign: 'right',
  },
  textInput: {
    height: 46,
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginVertical: 4,
  },
  saveBtn: {
    height: 50,
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
  },
});
