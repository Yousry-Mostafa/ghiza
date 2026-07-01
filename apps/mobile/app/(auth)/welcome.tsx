import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSignIn, useSignUp } from '@clerk/clerk-expo';

export default function WelcomeScreen() {
  const router = useRouter();

  const handleSignIn = () => {
    // For demo/testing, direct to onboarding/tabs. In real app, triggers Clerk flow.
    router.push('/(auth)/onboarding');
  };

  const handleSignUp = () => {
    router.push('/(auth)/onboarding');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoWrapper}>
          <Text style={styles.logoText}>غذاء</Text>
        </View>
        <Text style={styles.title}>مرحباً بك في غذاء</Text>
        <Text style={styles.subtitle}>
          شريكك الذكي في رحلة التغذية واللياقة البدنية المخصصة للثقافة العربية
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.primaryButton} onPress={handleSignUp}>
          <Text style={styles.primaryButtonText}>إنشاء حساب جديد</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={handleSignIn}>
          <Text style={styles.secondaryButtonText}>تسجيل الدخول</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.bypassButton} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.bypassText}>تخطي للرئيسية (للتجربة) ⚡</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 60,
  },
  header: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#2D6A4F',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#2D6A4F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  logoText: {
    fontSize: 36,
    color: '#FAFAF7',
    fontFamily: 'Cairo_700Bold',
  },
  title: {
    fontSize: 28,
    fontFamily: 'Cairo_700Bold',
    color: '#2D6A4F',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'NotoSansArabic_400Regular',
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  buttonContainer: {
    width: '100%',
    gap: 14,
  },
  primaryButton: {
    width: '100%',
    height: 54,
    backgroundColor: '#2D6A4F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryButtonText: {
    color: '#FAFAF7',
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
  },
  secondaryButton: {
    width: '100%',
    height: 54,
    borderWidth: 2,
    borderColor: '#2D6A4F',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#2D6A4F',
    fontSize: 18,
    fontFamily: 'Cairo_700Bold',
  },
  bypassButton: {
    alignItems: 'center',
    marginTop: 10,
  },
  bypassText: {
    color: '#F4A261',
    fontFamily: 'NotoSansArabic_400Regular',
    fontSize: 14,
  },
});
