// Connects the settings and health modes switches dynamically to save using PATCH /users/me,
// checks admin status via GET /admin/check-access, and uses Clerk signOut for logging out.
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Switch, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@clerk/clerk-expo';
import { useApi } from '../../src/hooks/useApi';
import { useApp } from '../../src/context/AppContext';
import { ApiErrorBanner } from '../../src/components/ApiErrorBanner';

export default function MoreScreen() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { get, patch } = useApi();
  const { currentUser, refetchUser, showToast } = useApp();

  const [isAdmin, setIsAdmin] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  // Check admin access on mount
  useEffect(() => {
    async function checkAdminAccess() {
      try {
        const res = await get<{ isAdmin: boolean }>('/admin/check-access');
        if (res && res.isAdmin) {
          setIsAdmin(true);
        }
      } catch (err) {
        setIsAdmin(false);
      }
    }
    checkAdminAccess();
  }, [get]);

  // Handle updates to user health toggles
  const handleToggle = async (field: 'diabetesMode' | 'anemiaMode' | 'ramadanMode', val: boolean) => {
    setIsMutating(true);
    setErrorMsg(null);
    try {
      await patch('/users/me', { [field]: val });
      await refetchUser();
      showToast('تمت تحديث الإعدادات بنجاح 👍', 'success');
    } catch (err: any) {
      setErrorMsg(err.messageAr || 'فشل تحديث الإعدادات الطبية');
    } finally {
      setIsMutating(false);
    }
  };

  const handleDownloadPDF = () => {
    showToast("جاري تحميل تقريرك الطبي الأسبوعي بصيغة PDF... 📄", "success");
  };

  const handleLogout = async () => {
    try {
      await signOut();
      router.replace('/(auth)/welcome');
    } catch (err) {
      showToast('حدث خطأ أثناء تسجيل الخروج', 'error');
    }
  };

  return (
    <View style={styles.container}>
      <ApiErrorBanner error={errorMsg} onRetry={() => setErrorMsg(null)} style={{ marginTop: 20 }} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {currentUser?.nameAr ? currentUser.nameAr.charAt(0) : 'أ'}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{currentUser?.nameAr || 'مستخدم غذاء'}</Text>
            <Text style={styles.profileEmail}>{currentUser?.email || 'email@ghiza.com'}</Text>
            <View style={styles.premiumTag}>
              <Text style={styles.premiumTagText}>
                {currentUser?.subscriptionTier === 'PREMIUM' ? 'باقة بريميوم ✨' : currentUser?.subscriptionTier === 'STANDARD' ? 'باقة ستاندرد ⭐' : 'باقة مجانية 🍂'}
              </Text>
            </View>
          </View>
        </View>

        {/* Health Modes Settings */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>الأوضاع الصحية 🩺</Text>
          {isMutating && <ActivityIndicator size="small" color="#2D6A4F" style={{ marginBottom: 10 }} />}
          
          <View style={styles.settingRow}>
            <Switch
              value={currentUser?.diabetesMode || false}
              onValueChange={(val) => handleToggle('diabetesMode', val)}
              trackColor={{ true: '#2D6A4F' }}
              disabled={isMutating}
            />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>وضع السكري</Text>
              <Text style={styles.settingDesc}>مراقبة المؤشر الجلايسيمي والتغذية السكرية</Text>
            </View>
          </View>

          <View style={styles.settingRow}>
            <Switch
              value={currentUser?.anemiaMode || false}
              onValueChange={(val) => handleToggle('anemiaMode', val)}
              trackColor={{ true: '#2D6A4F' }}
              disabled={isMutating}
            />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>وضع الأنيميا</Text>
              <Text style={styles.settingDesc}>تحذيرات امتصاص الحديد ومواعيد الشاي</Text>
            </View>
          </View>

          <View style={styles.settingRow}>
            <Switch
              value={currentUser?.ramadanMode || false}
              onValueChange={(val) => handleToggle('ramadanMode', val)}
              trackColor={{ true: '#2D6A4F' }}
              disabled={isMutating}
            />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>وضع صيام رمضان</Text>
              <Text style={styles.settingDesc}>مواقيت الإفطار والسحور ونافذة الترطيب</Text>
            </View>
          </View>
        </View>

        {/* Premium Tools */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>ميزات بريميوم الحصرية ⭐</Text>
          
          <TouchableOpacity style={styles.actionBtn} onPress={handleDownloadPDF}>
            <Ionicons name="document-text-outline" size={20} color="#2D6A4F" />
            <Text style={styles.actionBtnText}>تحميل التقرير الطبي الأسبوعي (PDF)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/(tabs)/ai-chat')}>
            <Ionicons name="sparkles-outline" size={20} color="#2D6A4F" />
            <Text style={styles.actionBtnText}>توليد قائمة المشتريات الذكية للأسبوع</Text>
          </TouchableOpacity>
        </View>

        {/* Preferences */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>التفضيلات العامة ⚙️</Text>

          <View style={styles.settingRow}>
            <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ true: '#2D6A4F' }} />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingTitle}>تنبيهات الهاتف</Text>
              <Text style={styles.settingDesc}>تذكير شرب المياه والوجبات اليومية</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.selectorRow}>
            <Ionicons name="chevron-back" size={16} color="#888" />
            <Text style={styles.selectorValue}>لهجة مصرية 🇪🇬</Text>
            <Text style={styles.selectorLabel}>اللهجة المفضلة للـ AI</Text>
          </TouchableOpacity>
        </View>

        {/* Admin Management Section - only rendered if isAdmin is true */}
        {isAdmin && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>إدارة التطبيق 🔧</Text>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => router.push('/admin/supplements')}
            >
              <Ionicons name="shield-checkmark-outline" size={20} color="#2D6A4F" />
              <Text style={styles.actionBtnText}>لوحة التحكم - إدارة المكملات</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Log Out */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>تسجيل الخروج</Text>
          <Ionicons name="log-out-outline" size={20} color="#D90429" />
        </TouchableOpacity>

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
  scrollContent: {
    padding: 20,
  },
  profileCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E0E0DB',
    marginBottom: 20,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2D6A4F',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  avatarText: {
    fontSize: 24,
    fontFamily: 'Cairo_700Bold',
    color: '#FAFAF7',
  },
  profileInfo: {
    alignItems: 'flex-end',
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  profileEmail: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#888',
    marginTop: 2,
  },
  premiumTag: {
    backgroundColor: '#FFF8E1',
    borderColor: '#FFE082',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 6,
  },
  premiumTagText: {
    fontSize: 10,
    fontFamily: 'Cairo_700Bold',
    color: '#827717',
  },
  sectionCard: {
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
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
  },
  settingTextContainer: {
    alignItems: 'flex-end',
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
  },
  settingDesc: {
    fontSize: 11,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#888',
    marginTop: 2,
    textAlign: 'right',
  },
  actionBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
    gap: 12,
  },
  actionBtnText: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#444',
    textAlign: 'right',
    flex: 1,
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0EE',
  },
  selectorLabel: {
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  selectorValue: {
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#2D6A4F',
    marginRight: 8,
  },
  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: '#D90429',
    height: 48,
    borderRadius: 12,
    marginTop: 10,
    gap: 8,
  },
  logoutText: {
    color: '#D90429',
    fontSize: 14,
    fontFamily: 'Cairo_700Bold',
  },
});
