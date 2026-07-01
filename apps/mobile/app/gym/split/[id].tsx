import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, LayoutAnimation } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Mocked Split exercises data matching seeds
const MOCK_SPLITS_DETAILS: Record<string, any> = {
  ppl: {
    nameAr: "سبليت الدفع والسحب والأرجل",
    nameEn: "Push Pull Legs (PPL)",
    days: [
      {
        dayNumber: 1,
        nameAr: "يوم الدفع (صدر، كتف، تراي)",
        exercises: [
          {
            id: "ex1",
            nameAr: "بنش بريس بالبار",
            nameEn: "Barbell Bench Press",
            muscle: "صدر",
            sets: 2,
            reps: "حتى الفشل",
            rest: "راحة ٩٠ ثانية",
            instructions: ["اتمدد على البنش الأفقي", "البار فوق منتصف صدرك", "انزل ببطء لمس صدرك", "ادفع للأعلى مع عصر الصدر"],
            tips: ["ركز على عصر الصدر مش بس رفع الوزن", "ظهرك ينحني طبيعياً"],
            mistakes: ["ترفع الأرداف عن البنش", "المرفقين منفرجين 90 درجة — خليهم 45-75"]
          },
          {
            id: "ex2",
            nameAr: "انكلاين دمبل بريس",
            nameEn: "Incline Dumbbell Press",
            muscle: "صدر علوي",
            sets: 2,
            reps: "حتى الفشل",
            rest: "راحة ٩٠ ثانية",
            instructions: ["البنش على زاوية 30-45 درجة", "الدمبل على مستوى صدرك العلوي", "ادفع للأعلى وعصر الصدر العلوي"],
            tips: ["30 درجة أحسن من 45 لتفعيل الصدر العلوي أكتر"],
            mistakes: ["زيادة زاوية البنش لـ 60 مما يحول الضغط للكتف"]
          }
        ]
      },
      {
        dayNumber: 2,
        nameAr: "يوم السحب (ظهر، كتف خلفي، باي)",
        exercises: [
          {
            id: "ex3",
            nameAr: "ديدليفت بالبار",
            nameEn: "Barbell Deadlift",
            muscle: "ظهر كامل / فخذ خلفي",
            sets: 2,
            reps: "حتى الفشل",
            rest: "راحة ١٢٠ ثانية",
            instructions: ["وقف قدام البار", "اقبض البار بعرض الكتفين", "ظهرك مستقيم", "ارفع بدفع الأرجل مش بسحب الظهر"],
            tips: ["الظهر مستقيم طول الوقت — ده الأهم"],
            mistakes: ["تقوس الظهر السفلي أثناء الرفع"]
          }
        ]
      }
    ]
  },
  arnold: {
    nameAr: "سبليت أرنولد الكلاسيكي",
    nameEn: "Arnold Split (Classic)",
    days: [
      {
        dayNumber: 1,
        nameAr: "يوم الصدر والظهر (Chest & Back)",
        exercises: [
          {
            id: "arn_ex1",
            nameAr: "تجميع دمبل بنش مستوي",
            nameEn: "Flat Dumbbell Press",
            muscle: "صدر متوسط",
            sets: 3,
            reps: "٨ - ١٢ عدة",
            rest: "راحة ٩٠ ثانية",
            instructions: ["استلقِ على ظهرك على بنش مستوٍ ممسكاً بدمبلين", "ادفع الأوزان لأعلى مباشرة فوق صدرك", "انزل بالدمبلين ببطء وجنب صدرك", "ادفع بقوة للأعلى"],
            tips: ["لا تدع الدمبلين يصطدمان في الأعلى لضمان توتر مستمر"],
            mistakes: ["فقدان التحكم بالوزن عند النزول"]
          },
          {
            id: "arn_ex2",
            nameAr: "سحب عالي للظهر بالبار (عريض)",
            nameEn: "Wide-Grip Lat Pulldown",
            muscle: "مجنص / لآتس",
            sets: 3,
            reps: "١٠ - ١٢ عدة",
            rest: "راحة ٦٠ ثانية",
            instructions: ["امسك البار بعرض أكبر من كتفيك", "اسحب البار لأسفل باتجاه صدرك العلوي مع إرجاع كتفيك للخلف", "تحكم في صعود البار للأعلى بالكامل"],
            tips: ["اسحب من خلال كوعك وليس معصم يدك"],
            mistakes: ["أرجحة الجسم للخلف بشكل مبالغ فيه"]
          }
        ]
      },
      {
        dayNumber: 2,
        nameAr: "يوم الكتف والذراعين (Shoulders & Arms)",
        exercises: [
          {
            id: "arn_ex3",
            nameAr: "ضغط كتف بالدمبل جالساً",
            nameEn: "Seated Dumbbell Shoulder Press",
            muscle: "كتف أمامي",
            sets: 3,
            reps: "٨ - ١٠ عدات",
            rest: "راحة ٩٠ ثانية",
            instructions: ["اجلس على كرسي مائل بزاوية قائمة", "ارفع الدمبلز لمستوى أذنيك", "ادفع الدمبلز للأعلى حتى تقترب من التلامس", "انزل للوضع الابتدائي"],
            tips: ["حافظ على تثبيت قدميك على الأرض للدعم"],
            mistakes: ["فرد الكوعين بالكامل أو تقويس الظهر بشكل زائد"]
          },
          {
            id: "arn_ex4",
            nameAr: "تبادل بايسبس بالدمبل واقفاُ",
            nameEn: "Standing Dumbbell Curl",
            muscle: "بايسبس",
            sets: 3,
            reps: "١٠ - ١٢ عدة",
            rest: "راحة ٦٠ ثانية",
            instructions: ["قف مستقيماً ممسكاً بدمبل في كل يد", "اقبض ذراعك للأعلى مع لف المعصم باتجاهك", "اعصر البايسبس في الأعلى ببطء", "انزل للوضع الأصلي"],
            tips: ["ثبت كوعك بجانب جسمك ولا تدعه يتحرك للأمام"],
            mistakes: ["أرجحة الوزن باستخدام الظهر"]
          }
        ]
      }
    ]
  },
  upper_lower: {
    nameAr: "سبليت أعلى وأسفل الجسم",
    nameEn: "Upper Lower Split",
    days: [
      {
        dayNumber: 1,
        nameAr: "يوم الجزء العلوي من الجسم (Upper Body)",
        exercises: [
          {
            id: "ul_ex1",
            nameAr: "ضغط الصدر بالبار مستوي",
            nameEn: "Barbell Bench Press",
            muscle: "صدر",
            sets: 3,
            reps: "٨ عدات",
            rest: "راحة ٩٠ ثانية",
            instructions: ["استلقِ على بنش مستوي وامسك البار بعرض مريح", "انزل بالبار حتى يلامس عظمة القص ببطء", "ادفع للأعلى بقوة وثبات"],
            tips: ["اضغط لوحي الكتفين معاً للخلف لتأمين مفاصل الكتف"],
            mistakes: ["نزول سريع وعنيف بالبار على الصدر"]
          },
          {
            id: "ul_ex2",
            nameAr: "تجديف بالدمبل منشار",
            nameEn: "One-Arm Dumbbell Row",
            muscle: "ظهر علوي",
            sets: 3,
            reps: "١٠ عدات",
            rest: "راحة ٦٠ ثانية",
            instructions: ["ضع ركبتك ويدك على بنش مستوٍ واليد الأخرى ممسكة بالدمبل", "اسحب الدمبل باتجاه حوضك مع إبقاء كوعك قريباً من جذعك", "انزل بالوزن تدريجياً لأسفل"],
            tips: ["حافظ على استقامة عمودك الفقري موازياً للبنش"],
            mistakes: ["لف الجذع والكتف لأعلى بشكل زائد"]
          }
        ]
      },
      {
        dayNumber: 2,
        nameAr: "يوم الجزء السفلي من الجسم (Lower Body)",
        exercises: [
          {
            id: "ul_ex3",
            nameAr: "قرفصاء بالبار (سكوات)",
            nameEn: "Barbell Squat",
            muscle: "فخذ أمامي (Quads)",
            sets: 3,
            reps: "٨ عدات",
            rest: "راحة ١٢٠ ثانية",
            instructions: ["ضع البار على عضلات الترابيس وقف بعرض كتفيك", "انزل للخلف ولأسفل وكأنك تجلس على كرسي", "ادفع من خلال كعب القدم للنهوض"],
            tips: ["حافظ على اتجاه ركبتيك متماشياً مع أصابع قدميك"],
            mistakes: ["السماح للركبتين بالانحناء للداخل"]
          }
        ]
      }
    ]
  }
};

export default function SplitDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const split = MOCK_SPLITS_DETAILS[id as string] || MOCK_SPLITS_DETAILS['ppl'];

  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [expandedExerciseId, setExpandedExerciseId] = useState<string | null>(null);

  const toggleExpand = (exId: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (expandedExerciseId === exId) {
      setExpandedExerciseId(null);
    } else {
      setExpandedExerciseId(exId);
    }
  };

  const handleAskAI = (exerciseName: string) => {
    router.push({
      pathname: '/(tabs)/ai-chat',
      params: { prefill: `اشرحلي طريقة تمرين ${exerciseName} وازاي اضمن الفورم الصح لتجنب الاصابة؟` }
    });
  };

  return (
    <View style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{split.nameAr}</Text>
          <Text style={styles.headerSubtitle}>{split.nameEn}</Text>
        </View>
      </View>

      {/* Days Horizontal Tab Selector */}
      <View style={styles.daysTabRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysScroll}>
          {split.days.map((day: any, idx: number) => (
            <TouchableOpacity
              key={idx}
              style={[styles.dayTab, activeDayIdx === idx && styles.dayTabActive]}
              onPress={() => {
                setActiveDayIdx(idx);
                setExpandedExerciseId(null);
              }}
            >
              <Text style={[styles.dayTabText, activeDayIdx === idx && styles.dayTabTextActive]}>
                يوم {day.dayNumber}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.exercisesList} showsVerticalScrollIndicator={false}>
        <Text style={styles.dayNameHeader}>{split.days[activeDayIdx].nameAr}</Text>

        {split.days[activeDayIdx].exercises.map((ex: any) => {
          const isExpanded = expandedExerciseId === ex.id;
          return (
            <View key={ex.id} style={styles.exerciseCard}>
              
              {/* Card Main Info */}
              <TouchableOpacity style={styles.cardMain} onPress={() => toggleExpand(ex.id)}>
                <View style={styles.chevron}>
                  <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color="#2D6A4F" />
                </View>
                <View style={styles.mainInfoRight}>
                  <Text style={styles.exerciseNameAr}>{ex.nameAr}</Text>
                  <Text style={styles.exerciseNameEn}>{ex.nameEn}</Text>
                  
                  <View style={styles.badgeRow}>
                    <View style={styles.muscleBadge}><Text style={styles.muscleText}>{ex.muscle}</Text></View>
                    <Text style={styles.setsText}>{ex.sets} سيت × {ex.reps} | {ex.rest}</Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Media Section (Static Mockup) */}
              <View style={styles.mediaContainer}>
                <Ionicons name="images-outline" size={32} color="#A0A09C" />
                <Text style={styles.mediaText}>الميديا والشروحات المرئية قريباً</Text>
              </View>

              {/* Expandable details */}
              {isExpanded && (
                <View style={styles.expandedContent}>
                  
                  {/* Instructions */}
                  <Text style={styles.expandSubTitle}>التعليمات الخطوة بخطوة 📝</Text>
                  {ex.instructions.map((ins: string, i: number) => (
                    <Text key={i} style={styles.instructionStep}>{i + 1}. {ins}</Text>
                  ))}

                  {/* Tips */}
                  <Text style={[styles.expandSubTitle, { marginTop: 12 }]}>نصائح الكوتش 💡</Text>
                  {ex.tips.map((tip: string, i: number) => (
                    <View key={i} style={styles.bulletRow}>
                      <Ionicons name="checkmark-circle" size={14} color="#2D6A4F" style={{ marginLeft: 6 }} />
                      <Text style={styles.bulletText}>{tip}</Text>
                    </View>
                  ))}

                  {/* Common Mistakes */}
                  <Text style={[styles.expandSubTitle, { marginTop: 12 }]}>أخطاء شائعة تجنبها ⚠️</Text>
                  {ex.mistakes.map((mis: string, i: number) => (
                    <View key={i} style={styles.bulletRow}>
                      <Ionicons name="close-circle" size={14} color="#D90429" style={{ marginLeft: 6 }} />
                      <Text style={styles.bulletText}>{mis}</Text>
                    </View>
                  ))}

                  {/* Ask AI Contextual Button */}
                  <TouchableOpacity style={styles.askAiBtn} onPress={() => handleAskAI(ex.nameAr)}>
                    <Ionicons name="sparkles" size={18} color="#FAFAF7" />
                    <Text style={styles.askAiBtnText}>اسأل غذاء AI عن التمرين ده</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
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
  headerTitleContainer: {
    flex: 1,
    alignItems: 'flex-end',
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#888',
    marginTop: 2,
  },
  daysTabRow: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
    paddingVertical: 8,
  },
  daysScroll: {
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
    gap: 12,
  },
  dayTab: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    backgroundColor: '#FAFAF7',
  },
  dayTabActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  dayTabText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  dayTabTextActive: {
    color: '#FFF',
  },
  exercisesList: {
    padding: 20,
  },
  dayNameHeader: {
    fontSize: 16,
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
    overflow: 'hidden',
  },
  cardMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  chevron: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 24,
  },
  mainInfoRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  exerciseNameAr: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  exerciseNameEn: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#888',
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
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
  setsText: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
  },
  mediaContainer: {
    height: 120,
    backgroundColor: '#FAFAF7',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E0E0DB',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  mediaText: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  expandedContent: {
    padding: 16,
    backgroundColor: '#FAFAF7',
    borderTopWidth: 1,
    borderTopColor: '#E0E0DB',
  },
  expandSubTitle: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginBottom: 6,
  },
  instructionStep: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
    textAlign: 'right',
    lineHeight: 18,
    marginBottom: 4,
  },
  bulletRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: 4,
  },
  bulletText: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
    textAlign: 'right',
    flex: 1,
  },
  askAiBtn: {
    flexDirection: 'row',
    height: 42,
    backgroundColor: '#2D6A4F',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 8,
  },
  askAiBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
  },
});
