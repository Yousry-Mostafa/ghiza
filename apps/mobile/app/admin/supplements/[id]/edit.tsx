// BUG 5 FIX: Admin supplement edit screen — was completely missing.
// Full-featured screen with Section A (basic info) and Section B (buy links manager).
// Single "حفظ كل التغييرات" button calls PATCH /admin/supplements/:id then
// PATCH /admin/supplements/:id/buy-links in sequence, with success/error feedback.
import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity,
  Switch, ActivityIndicator, Alert, Platform, KeyboardAvoidingView
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const SUPPLEMENT_CATEGORIES = [
  { value: 'PROTEIN', labelAr: 'بروتين' },
  { value: 'CREATINE', labelAr: 'كرياتين' },
  { value: 'VITAMINS', labelAr: 'فيتامينات' },
  { value: 'AMINO_ACIDS', labelAr: 'أحماض أمينية' },
  { value: 'FAT_BURNERS', labelAr: 'حارقات دهون' },
  { value: 'PRE_WORKOUT', labelAr: 'ما قبل التمرين' },
  { value: 'JOINT_SUPPORT', labelAr: 'دعم المفاصل' },
  { value: 'OMEGA', labelAr: 'أوميغا' },
  { value: 'OTHER', labelAr: 'أخرى' },
];

const HALAL_STATUSES = [
  { value: 'HALAL', labelAr: 'حلال ✅' },
  { value: 'HARAM', labelAr: 'حرام ❌' },
  { value: 'MASHBOOH', labelAr: 'مشبوه ⚠️' },
  { value: 'UNKNOWN', labelAr: 'غير محدد' },
];

const COUNTRIES = [
  { value: 'EGYPT', labelAr: '🇪🇬 مصر' },
  { value: 'UAE', labelAr: '🇦🇪 الإمارات' },
  { value: 'KSA', labelAr: '🇸🇦 السعودية' },
  { value: 'KUWAIT', labelAr: '🇰🇼 الكويت' },
  { value: 'QATAR', labelAr: '🇶🇦 قطر' },
  { value: 'OTHER', labelAr: 'أخرى' },
];

interface BuyLinkRow {
  id?: string;
  storeName: string;
  url: string;
  priceEGP: string;
  country: string;
  isAvailable: boolean;
}

export default function AdminSupplementEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const isNew = id === 'new';

  // Section A — Basic Info
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState('PROTEIN');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [benefitsAr, setBenefitsAr] = useState<string[]>(['']);
  const [dosageAr, setDosageAr] = useState('');
  const [warningsAr, setWarningsAr] = useState<string[]>(['']);
  const [halalStatus, setHalalStatus] = useState('HALAL');
  const [isVerified, setIsVerified] = useState(false);

  // Section B — Buy Links
  const [buyLinks, setBuyLinks] = useState<BuyLinkRow[]>([]);

  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Load existing supplement data if editing
  const loadSupplement = useCallback(async () => {
    if (isNew) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(`${API_BASE}/supplements/${id}`, {
        headers: { 'Accept': 'application/json' },
      });
      if (!response.ok) throw new Error('فشل تحميل بيانات المكمل');
      const data = await response.json();

      setNameAr(data.nameAr || '');
      setNameEn(data.nameEn || '');
      setCategory(data.category || 'PROTEIN');
      setDescriptionAr(data.descriptionAr || '');
      setBenefitsAr(data.benefitsAr?.length ? data.benefitsAr : ['']);
      setDosageAr(data.dosageAr || '');
      setWarningsAr(data.warningsAr?.length ? data.warningsAr : ['']);
      setHalalStatus(data.halalStatus || 'HALAL');
      setIsVerified(data.isVerified || false);

      if (data.buyLinks?.length) {
        setBuyLinks(data.buyLinks.map((l: any) => ({
          id: l.id,
          storeName: l.storeName || '',
          url: l.url || '',
          priceEGP: l.priceEGP ? String(l.priceEGP) : '',
          country: l.country || 'EGYPT',
          isAvailable: l.isAvailable !== false,
        })));
      }
    } catch (err: any) {
      setLoadError(err?.message || 'خطأ في تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  }, [id, isNew]);

  useEffect(() => {
    loadSupplement();
  }, [loadSupplement]);

  // Benefits list helpers
  const addBenefit = () => setBenefitsAr([...benefitsAr, '']);
  const updateBenefit = (idx: number, val: string) => {
    const updated = [...benefitsAr];
    updated[idx] = val;
    setBenefitsAr(updated);
  };
  const removeBenefit = (idx: number) => {
    setBenefitsAr(benefitsAr.filter((_, i) => i !== idx));
  };

  // Warnings list helpers
  const addWarning = () => setWarningsAr([...warningsAr, '']);
  const updateWarning = (idx: number, val: string) => {
    const updated = [...warningsAr];
    updated[idx] = val;
    setWarningsAr(updated);
  };
  const removeWarning = (idx: number) => {
    setWarningsAr(warningsAr.filter((_, i) => i !== idx));
  };

  // Buy links helpers
  const addBuyLink = () => {
    setBuyLinks([...buyLinks, { storeName: '', url: '', priceEGP: '', country: 'EGYPT', isAvailable: true }]);
  };
  const updateBuyLink = (idx: number, field: keyof BuyLinkRow, val: any) => {
    const updated = [...buyLinks];
    updated[idx] = { ...updated[idx], [field]: val };
    setBuyLinks(updated);
  };
  const removeBuyLink = (idx: number) => {
    setBuyLinks(buyLinks.filter((_, i) => i !== idx));
  };

  // Save handler — calls both PATCH endpoints in sequence
  const handleSave = async () => {
    if (!nameAr.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال اسم المكمل بالعربي');
      return;
    }

    setIsSaving(true);
    try {
      const basicInfoPayload = {
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        category,
        descriptionAr: descriptionAr.trim(),
        benefitsAr: benefitsAr.filter(b => b.trim()),
        dosageAr: dosageAr.trim(),
        warningsAr: warningsAr.filter(w => w.trim()),
        halalStatus,
        isVerified,
      };

      let supplementId = id;

      if (isNew) {
        // POST to create new supplement
        const createRes = await fetch(`${API_BASE}/admin/supplements`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(basicInfoPayload),
        });
        if (!createRes.ok) {
          const body = await createRes.json().catch(() => ({}));
          throw new Error(body?.message || 'فشل إنشاء المكمل');
        }
        const created = await createRes.json();
        supplementId = created.id;
      } else {
        // PATCH basic info for existing supplement
        const patchRes = await fetch(`${API_BASE}/admin/supplements/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(basicInfoPayload),
        });
        if (!patchRes.ok) {
          const body = await patchRes.json().catch(() => ({}));
          throw new Error(body?.message || 'فشل تحديث بيانات المكمل');
        }
      }

      // PATCH buy links — sends full array, replaces existing ones
      const linksPayload = {
        links: buyLinks.map(l => ({
          storeName: l.storeName.trim(),
          url: l.url.trim(),
          priceEGP: l.priceEGP ? parseFloat(l.priceEGP) : null,
          country: l.country,
          isAvailable: l.isAvailable,
        }))
      };

      const linksRes = await fetch(`${API_BASE}/admin/supplements/${supplementId}/buy-links`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(linksPayload),
      });
      if (!linksRes.ok) {
        const body = await linksRes.json().catch(() => ({}));
        throw new Error(body?.message || 'فشل حفظ روابط الشراء');
      }

      Alert.alert('✅ تم الحفظ بنجاح', 'تم حفظ بيانات المكمل وروابط الشراء بنجاح', [
        { text: 'موافق', onPress: () => router.back() }
      ]);
    } catch (err: any) {
      Alert.alert('❌ خطأ في الحفظ', err?.message || 'حدث خطأ غير متوقع - يرجى المحاولة مرة أخرى');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#2D6A4F" />
        <Text style={styles.loadingText}>جاري تحميل البيانات...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.loadingScreen}>
        <Ionicons name="alert-circle" size={40} color="#D90429" />
        <Text style={styles.errorText}>{loadError}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadSupplement}>
          <Text style={styles.retryBtnText}>إعادة المحاولة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#2D6A4F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isNew ? 'إضافة مكمل جديد' : 'تعديل المكمل'}</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ======== SECTION A: Basic Info ======== */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeaderText}>القسم الأول: المعلومات الأساسية 📋</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>الاسم بالعربي *</Text>
            <TextInput
              style={styles.textInput}
              value={nameAr}
              onChangeText={setNameAr}
              placeholder="مثال: واي بروتين كونسنتريت"
              placeholderTextColor="#aaa"
              textAlign="right"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>الاسم بالإنجليزي</Text>
            <TextInput
              style={styles.textInput}
              value={nameEn}
              onChangeText={setNameEn}
              placeholder="e.g. Whey Protein Concentrate"
              placeholderTextColor="#aaa"
            />
          </View>

          {/* Category Picker */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>الفئة / التصنيف</Text>
            <View style={styles.chipRow}>
              {SUPPLEMENT_CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat.value}
                  style={[styles.chip, category === cat.value && styles.chipActive]}
                  onPress={() => setCategory(cat.value)}
                >
                  <Text style={[styles.chipText, category === cat.value && styles.chipTextActive]}>
                    {cat.labelAr}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>الوصف (إيه هو وبيعمل إيه؟)</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={descriptionAr}
              onChangeText={setDescriptionAr}
              multiline
              numberOfLines={3}
              placeholder="اكتب وصفاً مفيداً وشاملاً للمكمل..."
              placeholderTextColor="#aaa"
              textAlign="right"
              textAlignVertical="top"
            />
          </View>

          {/* Benefits — dynamic list */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>الفوائد والمميزات ⭐</Text>
            {benefitsAr.map((benefit, idx) => (
              <View key={idx} style={styles.dynamicRow}>
                <TouchableOpacity onPress={() => removeBenefit(idx)} style={styles.removeBtn}>
                  <Ionicons name="close-circle" size={22} color="#D90429" />
                </TouchableOpacity>
                <TextInput
                  style={[styles.textInput, styles.flex1]}
                  value={benefit}
                  onChangeText={(val) => updateBenefit(idx, val)}
                  placeholder={`فايدة ${idx + 1}`}
                  placeholderTextColor="#aaa"
                  textAlign="right"
                />
              </View>
            ))}
            <TouchableOpacity style={styles.addRowBtn} onPress={addBenefit}>
              <Ionicons name="add-circle-outline" size={20} color="#2D6A4F" />
              <Text style={styles.addRowBtnText}>إضافة فايدة</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>الجرعة وطريقة التناول 🥄</Text>
            <TextInput
              style={[styles.textInput, styles.multilineInput]}
              value={dosageAr}
              onChangeText={setDosageAr}
              multiline
              numberOfLines={2}
              placeholder="مثال: 1 سكوب (30g) بعد التمرين مباشرة..."
              placeholderTextColor="#aaa"
              textAlign="right"
              textAlignVertical="top"
            />
          </View>

          {/* Warnings — dynamic list */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>تحذيرات هامة ⚠️</Text>
            {warningsAr.map((warn, idx) => (
              <View key={idx} style={styles.dynamicRow}>
                <TouchableOpacity onPress={() => removeWarning(idx)} style={styles.removeBtn}>
                  <Ionicons name="close-circle" size={22} color="#D90429" />
                </TouchableOpacity>
                <TextInput
                  style={[styles.textInput, styles.flex1]}
                  value={warn}
                  onChangeText={(val) => updateWarning(idx, val)}
                  placeholder={`تحذير ${idx + 1}`}
                  placeholderTextColor="#aaa"
                  textAlign="right"
                />
              </View>
            ))}
            <TouchableOpacity style={styles.addRowBtn} onPress={addWarning}>
              <Ionicons name="add-circle-outline" size={20} color="#F4A261" />
              <Text style={[styles.addRowBtnText, { color: '#F4A261' }]}>إضافة تحذير</Text>
            </TouchableOpacity>
          </View>

          {/* Halal Status */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>الحكم الشرعي</Text>
            <View style={styles.chipRow}>
              {HALAL_STATUSES.map(s => (
                <TouchableOpacity
                  key={s.value}
                  style={[styles.chip, halalStatus === s.value && styles.chipActive]}
                  onPress={() => setHalalStatus(s.value)}
                >
                  <Text style={[styles.chipText, halalStatus === s.value && styles.chipTextActive]}>
                    {s.labelAr}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Verified toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.fieldLabel}>محتوى موثق ✓</Text>
            <Switch
              value={isVerified}
              onValueChange={setIsVerified}
              trackColor={{ true: '#2D6A4F' }}
            />
          </View>
        </View>

        {/* ======== SECTION B: Buy Links Manager ======== */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeaderText}>القسم الثاني: روابط الشراء (سبونسر/أفيليت) 🛒</Text>
        </View>

        {buyLinks.map((link, idx) => (
          <View key={idx} style={[styles.card, styles.buyLinkCard]}>
            <View style={styles.buyLinkHeader}>
              <TouchableOpacity onPress={() => removeBuyLink(idx)} style={styles.deleteLinkBtn}>
                <Ionicons name="trash" size={18} color="#D90429" />
                <Text style={styles.deleteLinkText}>حذف</Text>
              </TouchableOpacity>
              <Text style={styles.buyLinkTitle}>رابط شراء {idx + 1}</Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>اسم المتجر</Text>
              <TextInput
                style={styles.textInput}
                value={link.storeName}
                onChangeText={(val) => updateBuyLink(idx, 'storeName', val)}
                placeholder="مثال: نيوتريشن زون مصر"
                placeholderTextColor="#aaa"
                textAlign="right"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>رابط الشراء (URL)</Text>
              <TextInput
                style={styles.textInput}
                value={link.url}
                onChangeText={(val) => updateBuyLink(idx, 'url', val)}
                placeholder="https://..."
                placeholderTextColor="#aaa"
                keyboardType="url"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>السعر بالجنيه المصري (اختياري)</Text>
              <TextInput
                style={styles.textInput}
                value={link.priceEGP}
                onChangeText={(val) => updateBuyLink(idx, 'priceEGP', val)}
                placeholder="مثال: 1250"
                placeholderTextColor="#aaa"
                keyboardType="decimal-pad"
                textAlign="right"
              />
            </View>

            {/* Country picker */}
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>الدولة</Text>
              <View style={styles.chipRow}>
                {COUNTRIES.map(c => (
                  <TouchableOpacity
                    key={c.value}
                    style={[styles.chip, link.country === c.value && styles.chipActive]}
                    onPress={() => updateBuyLink(idx, 'country', c.value)}
                  >
                    <Text style={[styles.chipText, link.country === c.value && styles.chipTextActive]}>
                      {c.labelAr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.toggleRow}>
              <Text style={styles.fieldLabel}>الرابط متاح حالياً</Text>
              <Switch
                value={link.isAvailable}
                onValueChange={(val) => updateBuyLink(idx, 'isAvailable', val)}
                trackColor={{ true: '#2D6A4F' }}
              />
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.addLinkBtn} onPress={addBuyLink}>
          <Ionicons name="add-circle" size={22} color="#2D6A4F" />
          <Text style={styles.addLinkBtnText}>إضافة رابط شراء جديد</Text>
        </TouchableOpacity>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Save button — fixed at bottom with safe area */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="save" size={20} color="#FFF" />
          )}
          <Text style={styles.saveBtnText}>
            {isSaving ? 'جاري الحفظ...' : 'حفظ كل التغييرات'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#FAFAF7',
  },
  loadingText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
  },
  errorText: {
    fontSize: 14,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#D90429',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  retryBtn: {
    backgroundColor: '#2D6A4F',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: {
    color: '#FFF',
    fontFamily: 'Cairo_700Bold',
    fontSize: 14,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0DB',
    gap: 12,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    textAlign: 'right',
  },
  scrollContent: {
    padding: 16,
  },
  sectionHeader: {
    backgroundColor: '#2D6A4F',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionHeaderText: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#FFF',
    textAlign: 'right',
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 12,
    gap: 16,
  },
  buyLinkCard: {
    borderColor: '#B2DFDB',
    borderWidth: 1.5,
  },
  buyLinkHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
    paddingBottom: 10,
  },
  buyLinkTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  deleteLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteLinkText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#D90429',
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#555',
    textAlign: 'right',
  },
  textInput: {
    backgroundColor: '#FAFAF7',
    borderWidth: 1,
    borderColor: '#E0E0DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: 'NotoSansArabic_400Regular',
    fontSize: 14,
    color: '#333',
    minHeight: 44,
  },
  multilineInput: {
    minHeight: 80,
    paddingTop: 10,
  },
  flex1: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    backgroundColor: '#FAFAF7',
  },
  chipActive: {
    borderColor: '#2D6A4F',
    backgroundColor: '#E8F5E9',
  },
  chipText: {
    fontSize: 12,
    fontFamily: 'Cairo_700Bold',
    color: '#666',
  },
  chipTextActive: {
    color: '#2D6A4F',
  },
  dynamicRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  removeBtn: {
    padding: 2,
  },
  addRowBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  addRowBtnText: {
    fontSize: 13,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  toggleRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addLinkBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#2D6A4F',
    borderStyle: 'dashed',
    paddingVertical: 14,
    marginBottom: 12,
  },
  addLinkBtnText: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0DB',
  },
  saveBtn: {
    flexDirection: 'row',
    height: 54,
    backgroundColor: '#2D6A4F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  saveBtnDisabled: {
    backgroundColor: '#8BAF9A',
  },
  saveBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Cairo_700Bold',
  },
});
