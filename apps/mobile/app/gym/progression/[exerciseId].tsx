import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Switch, Modal } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface LogItem {
  id: string;
  date: string;
  weightKg: number;
  reps: number;
  sets: number;
  volume: number;
  rpe?: number;
  notes?: string;
}

export default function ExerciseProgressionDetailScreen() {
  const router = useRouter();
  const { exerciseId, title } = useLocalSearchParams();
  const exerciseName = title || "بنش بريس بالبار";

  // Mocked weight history logs
  const [logs, setLogs] = useState<LogItem[]>([
    { id: "1", date: "٢٩ يونيو", weightKg: 80, reps: 8, sets: 2, volume: 1280, rpe: 9, notes: "كان صعب شوية" },
    { id: "2", date: "٢٢ يونيو", weightKg: 77.5, reps: 8, sets: 2, volume: 1240, rpe: 8, notes: "أداء ممتاز" },
    { id: "3", date: "١٥ يونيو", weightKg: 75, reps: 10, sets: 2, volume: 1500, rpe: 8, notes: "" },
    { id: "4", date: "٠٨ يونيو", weightKg: 70, reps: 10, sets: 2, volume: 1400, rpe: 7, notes: "بداية تفعيل السبليت" }
  ]);

  // Mocked Predictions
  const predictions = [
    { label: "بعد شهر", weight: "85kg", gain: "+5kg" },
    { label: "بعد شهرين", weight: "90kg", gain: "+10kg" },
    { label: "بعد ٣ شهور", weight: "92.5kg", gain: "+12.5kg" },
    { label: "بعد ٦ شهور", weight: "95kg", gain: "+15kg" },
    { label: "بعد سنة", weight: "100kg", gain: "+20kg" }
  ];

  // Quick Log Sheet States
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [weightKg, setWeightKg] = useState('');
  const [reps, setReps] = useState('');
  const [sets, setSets] = useState(2);
  const [toFailure, setToFailure] = useState(true);
  const [rpe, setRpe] = useState('9');
  const [notes, setNotes] = useState('');

  const handleQuickLog = () => {
    const w = parseFloat(weightKg);
    const r = parseInt(reps);
    if (isNaN(w) || isNaN(r)) {
      alert("يرجى إدخال الوزن والعدات");
      return;
    }

    const newLog: LogItem = {
      id: Date.now().toString(),
      date: "الآن",
      weightKg: w,
      reps: r,
      sets,
      volume: w * r * sets,
      rpe: parseInt(rpe),
      notes
    };

    setLogs([newLog, ...logs]);
    setIsQuickLogOpen(false);
    
    // reset
    setWeightKg('');
    setReps('');
    setNotes('');
  };

  const deleteLog = (id: string) => {
    setLogs(logs.filter(l => l.id !== id));
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerRightInfo}>
          <Text style={styles.headerTitle}>{exerciseName}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.muscleBadge}><Text style={styles.muscleText}>صدر</Text></View>
            <View style={styles.splitBadge}><Text style={styles.splitText}>سبليت PPL</Text></View>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Custom Visual Progression Chart using pure drawing mockup */}
        <View style={styles.chartCard}>
          <Text style={styles.cardSectionTitle}>مخطط القوة (فعلي ضد متوقع) 📊</Text>
          
          {/* Custom SVG line simulator */}
          <View style={styles.chartContainer}>
            <View style={styles.yAxis}>
              <Text style={styles.axisText}>100kg</Text>
              <Text style={styles.axisText}>80kg</Text>
              <Text style={styles.axisText}>60kg</Text>
              <Text style={styles.axisText}>40kg</Text>
            </View>
            
            {/* Visual SVG plot representation */}
            <View style={styles.plotArea}>
              {/* Grid Lines */}
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
              <View style={styles.gridLine} />
              
              {/* Logged Line (Blue Curve) */}
              <View style={styles.actualCurve} />
              
              {/* Future Line (Green Dashed Curve) */}
              <View style={styles.predictedCurve} />

              {/* Personal Record Highlight Dot */}
              <View style={styles.prDot}>
                <View style={styles.prDotInner} />
              </View>
            </View>
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#F4A261' }]} />
              <Text style={styles.legendLabel}>رقم قياسي</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#2D6A4F', borderStyle: 'dashed', borderWidth: 1 }]} />
              <Text style={styles.legendLabel}>متوقع</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#457B9D' }]} />
              <Text style={styles.legendLabel}>الفعلي</Text>
            </View>
          </View>
        </View>

        {/* Prediction Cards horizontal scroll */}
        <Text style={styles.sectionTitle}>توقعات القوة المستقبلية (غذاء AI):</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.predictionsScroll}>
          {predictions.map((p, i) => (
            <View key={i} style={styles.predictCard}>
              <Text style={styles.predictLabel}>{p.label}</Text>
              <Text style={styles.predictWeight}>{p.weight}</Text>
              <Text style={styles.predictGain}>{p.gain}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Best Personal Records */}
        <View style={styles.prSummaryCard}>
          <Text style={styles.cardSectionTitle}>🏆 أفضل أداء مسجل</Text>
          <View style={styles.prGrid}>
            <View style={styles.prCell}>
              <Text style={styles.prSubLabel}>أقصى وزن</Text>
              <Text style={styles.prVal}>80 كجم × 8 تكرارات</Text>
            </View>
            <View style={styles.prCell}>
              <Text style={styles.prSubLabel}>أقصى حجم تمرين</Text>
              <Text style={styles.prVal}>1,500 كجم (75×10×2)</Text>
            </View>
          </View>
        </View>

        {/* Log History */}
        <Text style={styles.sectionTitle}>تاريخ التسجيلات:</Text>
        <View style={styles.logsContainer}>
          {logs.map((item) => (
            <View key={item.id} style={styles.logRow}>
              <TouchableOpacity onPress={() => deleteLog(item.id)} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={18} color="#D90429" />
              </TouchableOpacity>
              <View style={styles.logDetails}>
                <Text style={styles.logWeightText}>{item.weightKg} كجم × {item.reps} عدات ({item.sets} مجاميع)</Text>
                {item.notes ? <Text style={styles.logNotesText}>📝 {item.notes}</Text> : null}
                <Text style={styles.logVolText}>الحجم الكلي: {item.volume} كجم | الجهد (RPE): {item.rpe || 8}</Text>
              </View>
              <Text style={styles.logDateText}>{item.date}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* FAB Quick Log Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setIsQuickLogOpen(true)}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      {/* Quick Log Modal Bottom Sheet */}
      <Modal
        visible={isQuickLogOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsQuickLogOpen(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>تسجيل وزن سريع 🏋️</Text>
            <Text style={styles.modalSubtitle}>{exerciseName}</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>الوزن المستهدف (كجم)</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                placeholder="مثال: 80"
                value={weightKg}
                onChangeText={setWeightKg}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>التكرار (العدات)</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                placeholder="مثال: 8"
                value={reps}
                onChangeText={setReps}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.label}>حتى الفشل العضلي</Text>
              <Switch value={toFailure} onValueChange={setToFailure} trackColor={{ true: '#2D6A4F' }} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>ملاحظات سريعة</Text>
              <TextInput
                style={styles.textInput}
                placeholder="أضف ملاحظاتك هنا..."
                value={notes}
                onChangeText={setNotes}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsQuickLogOpen(false)}>
                <Text style={styles.cancelBtnText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleQuickLog}>
                <Text style={styles.confirmBtnText}>تسجيل 📝</Text>
              </TouchableOpacity>
            </View>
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
  headerRightInfo: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  badgeRow: {
    flexDirection: 'row-reverse',
    gap: 8,
    marginTop: 4,
  },
  muscleBadge: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  muscleText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  splitBadge: {
    backgroundColor: '#FFF8E1',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#FFE082',
  },
  splitText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#E65100',
  },
  scrollContent: {
    padding: 20,
  },
  chartCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 16,
    marginBottom: 20,
  },
  cardSectionTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginBottom: 12,
  },
  chartContainer: {
    flexDirection: 'row',
    height: 150,
    marginTop: 10,
  },
  yAxis: {
    width: 45,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  axisText: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: '#888',
  },
  plotArea: {
    flex: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E0E0DB',
    position: 'relative',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  gridLine: {
    height: 1,
    backgroundColor: '#F0F0EE',
    width: '100%',
  },
  actualCurve: {
    position: 'absolute',
    left: 0,
    bottom: 20,
    width: '50%',
    height: 60,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: '#457B9D',
    borderTopRightRadius: 30,
  },
  predictedCurve: {
    position: 'absolute',
    right: 0,
    top: 30,
    width: '50%',
    height: 40,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: '#2D6A4F',
    borderTopLeftRadius: 20,
  },
  prDot: {
    position: 'absolute',
    left: '46%',
    bottom: 74,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(244, 162, 97, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  prDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F4A261',
  },
  legendRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    gap: 16,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
  },
  legendColor: {
    width: 16,
    height: 4,
    borderRadius: 2,
  },
  legendLabel: {
    fontSize: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
    marginBottom: 12,
  },
  predictionsScroll: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginBottom: 20,
  },
  predictCard: {
    width: 100,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  predictLabel: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  predictWeight: {
    fontSize: 18,
    fontFamily: 'Inter_400Regular',
    fontWeight: 'bold',
    color: '#2D6A4F',
    marginVertical: 4,
  },
  predictGain: {
    fontSize: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#F4A261',
  },
  prSummaryCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 16,
    marginBottom: 20,
  },
  prGrid: {
    flexDirection: 'row-reverse',
    gap: 12,
    marginTop: 8,
  },
  prCell: {
    flex: 1,
    backgroundColor: '#FAFAF7',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  prSubLabel: {
    fontSize: 11,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  prVal: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#2D6A4F',
    fontWeight: 'bold',
    marginTop: 4,
  },
  logsContainer: {
    gap: 12,
  },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 12,
  },
  deleteBtn: {
    padding: 4,
  },
  logDetails: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 12,
  },
  logWeightText: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  logVolText: {
    fontSize: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
  },
  logNotesText: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#555',
    marginTop: 2,
  },
  logDateText: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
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
    shadowRadius: 6,
    elevation: 6,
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
  modalSubtitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    textAlign: 'center',
    marginTop: -8,
    marginBottom: 8,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    textAlign: 'right',
  },
  textInput: {
    height: 48,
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
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderWidth: 1.5,
    borderColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#2D6A4F',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  confirmBtn: {
    flex: 1,
    height: 48,
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
});
