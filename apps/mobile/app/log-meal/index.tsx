// Complete end-to-end API connected log-meal screen.
// Implements debounced search from /foods/search, portion fetching from /foods/:id,
// camera/gallery photo upload with smart vision mock bypass, and submits meal via POST /meals.
import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet, Text, View, TextInput, TouchableOpacity,
  ScrollView, Modal, Switch, Alert, ActivityIndicator, Platform, KeyboardAvoidingView
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { MealType, RamadanMealType } from '@workspace/shared';
import { useApi } from '../../src/hooks/useApi';
import { ApiErrorBanner } from '../../src/components/ApiErrorBanner';
import { useApp } from '../../src/context/AppContext';

// Offline fallback foods
const MOCK_FOODS = [
  { id: "1", nameAr: "فول مدمس", nameEn: "Foul Mudammas", calories: 88, protein: 5.2, carbs: 14, fat: 1.6, isHalal: true },
  { id: "2", nameAr: "كشري مصري", nameEn: "Koshary", calories: 130, protein: 4.5, carbs: 24, fat: 2.3, isHalal: true },
  { id: "3", nameAr: "طعمية (فلافل)", nameEn: "Taameya", calories: 250, protein: 10, carbs: 27, fat: 11, isHalal: true },
  { id: "4", nameAr: "بيض مقلي", nameEn: "Fried Eggs", calories: 196, protein: 13.6, carbs: 1, fat: 15, isHalal: true },
  { id: "5", nameAr: "جبن أبيض دمياطي", nameEn: "Domiati Feta", calories: 215, protein: 13, carbs: 3, fat: 17, isHalal: true }
];

export default function LogMealScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { get, post, upload } = useApi();
  const { showToast } = useApp();

  // Screen level states
  const [searchQuery, setSearchQuery] = useState('');
  const [foodsList, setFoodsList] = useState<any[]>(MOCK_FOODS);
  const [selectedItems, setSelectedItems] = useState<any[]>([]);
  const [mealType, setMealType] = useState<MealType>(MealType.BREAKFAST);
  const [isSharedPlate, setIsSharedPlate] = useState(false);
  const [isRamadanMeal, setIsRamadanMeal] = useState(false);
  const [ramadanMealType, setRamadanMealType] = useState<RamadanMealType>(RamadanMealType.SUHOOR);
  const [notes, setNotes] = useState('');

  // Portion Modal
  const [isPortionModalVisible, setIsPortionModalVisible] = useState(false);
  const [selectedFoodForPortion, setSelectedFoodForPortion] = useState<any>(null);
  const [availablePortions, setAvailablePortions] = useState<any[]>([]);
  const [portionGrams, setPortionGrams] = useState('150');
  const [portionName, setPortionName] = useState('حصة متوسطة');
  const [isLoadingPortions, setIsLoadingPortions] = useState(false);

  // Photo Analysis States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Debounced search query
  useEffect(() => {
    if (!searchQuery) {
      setFoodsList(MOCK_FOODS);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const results = await get<any[]>(`/foods/search?q=${encodeURIComponent(searchQuery)}`);
        if (results && results.length > 0) {
          setFoodsList(results.map((f: any) => ({
            id: f.id,
            nameAr: f.nameAr,
            nameEn: f.nameEn,
            calories: f.caloriesPer100g,
            protein: f.proteinPer100g,
            carbs: f.carbsPer100g,
            fat: f.fatPer100g,
            isHalal: f.isHalal === 'HALAL'
          })));
        } else {
          setFoodsList([]);
        }
      } catch (err) {
        console.warn('Backend search failed, fallback to local search');
        setFoodsList(MOCK_FOODS.filter(food =>
          food.nameAr.includes(searchQuery) || food.nameEn.toLowerCase().includes(searchQuery.toLowerCase())
        ));
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, get]);

  // When a food is selected, query its details to fetch commonPortions
  const openPortionSelector = async (food: any) => {
    setSelectedFoodForPortion(food);
    setAvailablePortions([]);
    setPortionName('حصة متوسطة');
    setPortionGrams('100');
    setIsPortionModalVisible(true);
    setIsLoadingPortions(true);

    try {
      const detailedFood = await get<any>(`/foods/${food.id}`);
      if (detailedFood && detailedFood.commonPortions) {
        let portions = [];
        if (typeof detailedFood.commonPortions === 'string') {
          portions = JSON.parse(detailedFood.commonPortions);
        } else {
          portions = detailedFood.commonPortions;
        }
        setAvailablePortions(portions);
        if (portions.length > 0) {
          setPortionName(portions[0].nameAr);
          setPortionGrams(String(portions[0].grams));
        }
      }
    } catch (err) {
      console.warn('Failed to load portions from API, using default', err);
    } finally {
      setIsLoadingPortions(false);
    }
  };

  const addFoodItem = () => {
    if (selectedFoodForPortion) {
      const grams = parseFloat(portionGrams) || 100;
      const factor = grams / 100;
      
      const newItem = {
        foodItemId: selectedFoodForPortion.id,
        nameAr: selectedFoodForPortion.nameAr,
        portionNameAr: portionName,
        portionGrams: grams,
        calories: selectedFoodForPortion.calories * factor,
        protein: selectedFoodForPortion.protein * factor,
        carbs: selectedFoodForPortion.carbs * factor,
        fat: selectedFoodForPortion.fat * factor
      };

      setSelectedItems([...selectedItems, newItem]);
      setIsPortionModalVisible(false);
      setSelectedFoodForPortion(null);
    }
  };

  const removeItem = (index: number) => {
    const updated = [...selectedItems];
    updated.splice(index, 1);
    setSelectedItems(updated);
  };

  const handlePhotoSourceChoice = () => {
    Alert.alert(
      'تحليل الوجبة بالذكاء الاصطناعي 📸',
      'اختر مصدر الصورة لتحليلها بواسطة غذاء AI:',
      [
        { text: 'التقط صورة بالكاميرا 📷', onPress: () => runPhotoAnalysis('camera') },
        { text: 'اختر من الاستوديو 🖼️', onPress: () => runPhotoAnalysis('gallery') },
        { text: 'إلغاء', style: 'cancel' }
      ]
    );
  };

  const runPhotoAnalysis = async (source: 'camera' | 'gallery') => {
    setCameraError(null);
    setAnalysisResult(null);

    let result: ImagePicker.ImagePickerResult;

    if (source === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        setCameraError('لم يتم منح صلاحية الكاميرا — يرجى تفعيلها من إعدادات الهاتف');
        return;
      }
      try {
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
      } catch (err: any) {
        setCameraError('تعذر فتح الكاميرا - يرجى استخدام الاستوديو بدلاً منها');
        return;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        setCameraError('لم يتم منح صلاحية الاستوديو — يرجى تفعيلها من إعدادات الهاتف');
        return;
      }
      try {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });
      } catch (err: any) {
        setCameraError('تعذر فتح الاستوديو - يرجى المحاولة مرة أخرى');
        return;
      }
    }

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return;
    }

    const imageAsset = result.assets[0];
    const localUri = imageAsset.uri;

    setIsAnalyzing(true);

    const formData = new FormData();
    const fileName = localUri.split('/').pop() || 'meal-photo.jpg';
    const mimeType = imageAsset.mimeType || 'image/jpeg';
    
    formData.append('image', {
      uri: localUri,
      name: fileName,
      type: mimeType,
    } as any);

    try {
      const data = await upload<any>('/ai/photo-analyze', formData);
      setAnalysisResult(data);
      if (data.notes && data.notes.includes('محاكاة')) {
        showToast('تنبيه: تم استخدام تحليل محاكاة لعدم توفر مفاتيح السيرفر', 'info');
      }
    } catch (err: any) {
      // Graceful error message if AWS/Claude is unconfigured
      setCameraError('الكاميرا تحتاج إعداد السيرفر أولاً (AWS/Claude) للتحليل السحابي الفعلي.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const addAnalyzedFood = () => {
    if (analysisResult) {
      const newItem = {
        foodItemId: `ai-detected-${Date.now()}`,
        nameAr: analysisResult.nameAr,
        portionNameAr: 'حصة متوسطة',
        portionGrams: analysisResult.estimatedGrams || 150,
        calories: analysisResult.calories,
        protein: analysisResult.protein,
        carbs: analysisResult.carbs,
        fat: analysisResult.fat
      };
      setSelectedItems([...selectedItems, newItem]);
      setAnalysisResult(null);
    }
  };

  const submitMeal = async () => {
    if (selectedItems.length === 0) return;
    setSubmitError(null);

    try {
      await post<any>('/meals', {
        mealType,
        isSharedPlate,
        isRamadanMeal,
        ramadanMealType: isRamadanMeal ? ramadanMealType : null,
        notes: notes || undefined,
        items: selectedItems.map(item => ({
          foodItemId: item.foodItemId,
          portionNameAr: item.portionNameAr,
          portionGrams: item.portionGrams,
          nameAr: item.nameAr,
          calories: item.calories,
          protein: item.protein,
          carbs: item.carbs,
          fat: item.fat
        }))
      });
      
      showToast('تم تسجيل الوجبة بنجاح! 🍽️', 'success');
      router.replace('/(tabs)/meals');
    } catch (err: any) {
      setSubmitError(err.messageAr || 'حدث خطأ أثناء الاتصال بالخادم لتسجيل الوجبة');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ApiErrorBanner error={submitError} onRetry={submitMeal} style={{ marginTop: 20 }} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Actions */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>سجل وجبتك</Text>
        </View>

        {/* Meal Config Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>تفاصيل الوجبة ⚙️</Text>
          
          {/* Meal Type Selection */}
          <Text style={styles.miniLabel}>نوع الوجبة</Text>
          <View style={styles.mealTypesRow}>
            {Object.values(MealType).map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.mealTypeBtn, mealType === type && styles.mealTypeBtnActive]}
                onPress={() => setMealType(type)}
              >
                <Text style={[styles.mealTypeBtnText, mealType === type && styles.mealTypeBtnTextActive]}>
                  {type === 'BREAKFAST' ? 'إفطار' : type === 'LUNCH' ? 'غداء' : type === 'DINNER' ? 'عشاء' : type === 'SUHOOR' ? 'سحور' : type === 'IFTAR' ? 'إفطار رمضان' : 'خفيفة'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Shared Plate Toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>مشاركة الطبق مع العائلة</Text>
            <Switch value={isSharedPlate} onValueChange={setIsSharedPlate} trackColor={{ true: '#2D6A4F' }} />
          </View>

          {/* Ramadan Meal Toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>وجبة رمضانية</Text>
            <Switch value={isRamadanMeal} onValueChange={setIsRamadanMeal} trackColor={{ true: '#2D6A4F' }} />
          </View>

          {isRamadanMeal && (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.miniLabel}>توقيت الوجبة الرمضانية</Text>
              <View style={styles.mealTypesRow}>
                {Object.values(RamadanMealType).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.mealTypeBtn, ramadanMealType === type && styles.mealTypeBtnActive]}
                    onPress={() => setRamadanMealType(type)}
                  >
                    <Text style={[styles.mealTypeBtnText, ramadanMealType === type && styles.mealTypeBtnTextActive]}>
                      {type === 'SUHOOR' ? 'سحور' : type === 'IFTAR_STARTER' ? 'مقبلات الإفطار' : type === 'IFTAR_MAIN' ? 'وجبة إفطار رئيسية' : 'حلويات إفطار'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Notes Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.miniLabel}>ملاحظات الوجبة</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="اكتب أي ملاحظات إضافية هنا..."
              value={notes}
              onChangeText={setNotes}
            />
          </View>
        </View>

        {/* Camera Photo Analysis Module */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>التحليل الذكي بالصورة 📸</Text>
          <Text style={styles.cardSubtitle}>التقط صورة لطعامك أو اختر من الاستوديو وسيقوم غذاء AI بتصنيفها تلقائياً وحساب السعرات.</Text>
          
          <TouchableOpacity
            style={[styles.cameraBtn, isAnalyzing && styles.cameraBtnDisabled]}
            onPress={handlePhotoSourceChoice}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Ionicons name="camera" size={24} color="#FFF" />
            )}
            <Text style={styles.cameraBtnText}>
              {isAnalyzing ? 'جاري التحليل...' : 'صور أو اختر أكلتك وحللها'}
            </Text>
          </TouchableOpacity>

          {isAnalyzing && (
            <View style={styles.analyzingOverlay}>
              <Text style={styles.analyzingText}>⏳ جاري تحليل صورتك بواسطة غذاء AI...</Text>
            </View>
          )}

          {cameraError && !isAnalyzing && (
            <View style={styles.errorCard}>
              <Ionicons name="alert-circle" size={18} color="#D90429" />
              <Text style={styles.errorText}>{cameraError}</Text>
            </View>
          )}

          {analysisResult && (
            <View style={styles.resultCard}>
              <Text style={styles.resultTitle}>تم التعرف على الطعام! 🎉</Text>
              <Text style={styles.resultFoodName}>{analysisResult.nameAr}</Text>
              <Text style={styles.resultGrams}>الكمية المقدرة: {analysisResult.estimatedGrams} جم ({Math.round((analysisResult.confidence || 0) * 100)}% دقة)</Text>
              
              <View style={styles.resultMacros}>
                <Text style={styles.resultMacroText}>سعرات: {analysisResult.calories} | بروتين: {analysisResult.protein}g | كارب: {analysisResult.carbs}g</Text>
              </View>

              <TouchableOpacity style={styles.confirmAnalysisBtn} onPress={addAnalyzedFood}>
                <Text style={styles.confirmAnalysisText}>أضف للوجبة</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Selected Items List */}
        {selectedItems.length > 0 && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionLabel}>الأطعمة المضافة حالياً 📝</Text>
            {selectedItems.map((item, idx) => (
              <View key={idx} style={styles.selectedFoodRow}>
                <TouchableOpacity onPress={() => removeItem(idx)}>
                  <Ionicons name="trash-outline" size={20} color="#D90429" />
                </TouchableOpacity>
                <View style={styles.selectedFoodInfo}>
                  <Text style={styles.selectedFoodName}>{item.nameAr}</Text>
                  <Text style={styles.selectedFoodGrams}>{item.portionNameAr} ({item.portionGrams} جم) - {Math.round(item.calories)} سعر</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Search & Add Foods Database */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionLabel}>قاعدة بيانات الأغذية 🔍</Text>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#888" style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="ابحث عن أكل مصري أو عربي..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Search Results */}
          <View style={styles.resultsList}>
            {foodsList.map((food, idx) => (
              <TouchableOpacity key={food.id || idx} style={styles.foodCard} onPress={() => openPortionSelector(food)}>
                <View style={styles.foodCardLeft}>
                  <Ionicons name="add-circle" size={24} color="#2D6A4F" />
                </View>
                <View style={styles.foodCardRight}>
                  <Text style={styles.foodNameAr}>{food.nameAr}</Text>
                  <Text style={styles.foodMacros}>{food.calories} سعر/100جم | ب: {food.protein}ج | ك: {food.carbs}ج</Text>
                  {food.isHalal && (
                    <View style={styles.halalBadge}>
                      <Text style={styles.halalText}>حلال ✅</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
            {foodsList.length === 0 && (
              <Text style={styles.noFoodsText}>لا توجد نتائج بحث تطابق مدخلاتك</Text>
            )}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.submitBtn, selectedItems.length === 0 && styles.submitBtnDisabled]}
          onPress={submitMeal}
          disabled={selectedItems.length === 0}
        >
          <Text style={styles.submitBtnText}>سجل الوجبة اليوم 🍽️</Text>
        </TouchableOpacity>
      </View>

      {/* Portion Selection Modal Sheet */}
      <Modal
        visible={isPortionModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsPortionModalVisible(false)}
      >
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>تحديد حجم الحصة والجرام</Text>
            {selectedFoodForPortion && (
              <Text style={styles.modalFoodName}>{selectedFoodForPortion.nameAr}</Text>
            )}

            {isLoadingPortions ? (
              <ActivityIndicator size="small" color="#2D6A4F" style={{ marginVertical: 20 }} />
            ) : (
              availablePortions.length > 0 && (
                <View style={styles.portionChipsContainer}>
                  {availablePortions.map((p, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={[styles.portionChip, portionName === p.nameAr && styles.portionChipActive]}
                      onPress={() => {
                        setPortionName(p.nameAr);
                        setPortionGrams(String(p.grams));
                      }}
                    >
                      <Text style={[styles.portionChipText, portionName === p.nameAr && styles.portionChipTextActive]}>
                        {p.nameAr} ({p.grams} جم)
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>اسم الحصة</Text>
              <TextInput
                style={styles.textInput}
                value={portionName}
                onChangeText={setPortionName}
                placeholder="مثال: طبق متوسط، قطعة، ملعقة..."
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>الوزن التقريبي بالجرام</Text>
              <TextInput
                style={styles.textInput}
                keyboardType="numeric"
                value={portionGrams}
                onChangeText={setPortionGrams}
                placeholder="مثال: 150"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsPortionModalVisible(false)}>
                <Text style={styles.cancelBtnText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={addFoodItem}>
                <Text style={styles.confirmBtnText}>أضف للوجبة</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  sectionCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
    marginBottom: 10,
  },
  cardSubtitle: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    textAlign: 'right',
    lineHeight: 18,
    marginBottom: 12,
  },
  miniLabel: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
    textAlign: 'right',
    marginBottom: 6,
  },
  mealTypesRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  mealTypeBtn: {
    backgroundColor: '#FAFAF7',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
  },
  mealTypeBtnActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  mealTypeBtnText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  mealTypeBtnTextActive: {
    color: '#FFF',
  },
  toggleRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },
  toggleLabel: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#333',
  },
  inputGroup: {
    marginTop: 10,
  },
  notesInput: {
    backgroundColor: '#FAFAF7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 10,
    fontSize: 13,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  cameraBtn: {
    height: 48,
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  cameraBtnDisabled: {
    opacity: 0.6,
  },
  cameraBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  analyzingOverlay: {
    marginTop: 8,
    alignItems: 'center',
  },
  analyzingText: {
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#F4A261',
  },
  errorCard: {
    backgroundColor: '#FFCDD2',
    padding: 10,
    borderRadius: 8,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  errorText: {
    color: '#D90429',
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'right',
    flex: 1,
  },
  resultCard: {
    backgroundColor: '#EAF5F0',
    borderColor: '#2D6A4F',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    alignItems: 'flex-end',
  },
  resultTitle: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  resultFoodName: {
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    marginVertical: 4,
  },
  resultGrams: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  resultMacros: {
    marginVertical: 8,
  },
  resultMacroText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#444',
  },
  confirmAnalysisBtn: {
    backgroundColor: '#2D6A4F',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 4,
  },
  confirmAnalysisText: {
    color: '#FFF',
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
  },
  selectedFoodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
  },
  selectedFoodInfo: {
    alignItems: 'flex-end',
  },
  selectedFoodName: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  selectedFoodGrams: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    marginTop: 2,
  },
  searchBar: {
    flexDirection: 'row',
    height: 44,
    backgroundColor: '#FAFAF7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
    fontSize: 14,
  },
  resultsList: {
    gap: 8,
  },
  foodCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 12,
    padding: 12,
  },
  foodCardLeft: {
    justifyContent: 'center',
  },
  foodCardRight: {
    alignItems: 'flex-end',
  },
  foodNameAr: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  foodMacros: {
    fontSize: 11,
    color: '#777',
    fontFamily: 'NotoSansArabic_400Regular',
    marginTop: 2,
  },
  halalBadge: {
    backgroundColor: '#EAF5F0',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
    marginTop: 4,
  },
  halalText: {
    fontSize: 9,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  noFoodsText: {
    fontSize: 12,
    color: '#888',
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'center',
    paddingVertical: 12,
  },
  footer: {
    paddingHorizontal: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0DB',
  },
  submitBtn: {
    height: 48,
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 15,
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
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'center',
  },
  modalFoodName: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
    textAlign: 'center',
  },
  label: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    textAlign: 'right',
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: '#FAFAF7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    padding: 10,
    fontSize: 14,
    textAlign: 'right',
    fontFamily: 'NotoSansArabic_400Regular',
  },
  portionChipsContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 6,
    justifyContent: 'center',
  },
  portionChip: {
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  portionChipActive: {
    backgroundColor: '#2D6A4F',
    borderColor: '#2D6A4F',
  },
  portionChipText: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666',
  },
  portionChipTextActive: {
    color: '#FFF',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#E0E0DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#666',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
  confirmBtn: {
    flex: 1,
    height: 44,
    backgroundColor: '#2D6A4F',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
});
