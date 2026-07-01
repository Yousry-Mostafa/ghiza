import React, { useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator, I18nManager, Platform } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ClerkProvider, useAuth } from '@clerk/clerk-expo';
import { useFonts } from 'expo-font';
import { Cairo_700Bold } from '@expo-google-fonts/cairo';
import { NotoSansArabic_400Regular } from '@expo-google-fonts/noto-sans-arabic';
import { Inter_400Regular } from '@expo-google-fonts/inter';
import * as Notifications from 'expo-notifications';
import { AppContextProvider, useApp } from '../src/context/AppContext';
import '../global.css';

// Force RTL layout only on native (web handles direction via CSS)
if (Platform.OS !== 'web') {
  I18nManager.forceRTL(true);
  I18nManager.allowRTL(true);
}

declare const process: any;

const CLERK_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ||
  process.env.CLERK_PUBLISHABLE_KEY ||
  'pk_test_placeholder';

// Web-safe token cache: use localStorage on web, SecureStore on native
const tokenCache = Platform.OS === 'web'
  ? {
      async getToken(key: string) {
        try { return Promise.resolve(localStorage.getItem(key)); } catch { return null; }
      },
      async saveToken(key: string, value: string) {
        try { localStorage.setItem(key, value); } catch {}
      },
    }
  : {
      async getToken(key: string) {
        try {
          const SecureStore = require('expo-secure-store');
          return SecureStore.getItemAsync(key);
        } catch { return null; }
      },
      async saveToken(key: string, value: string) {
        try {
          const SecureStore = require('expo-secure-store');
          return SecureStore.setItemAsync(key, value);
        } catch {}
      },
    };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function InitialNavigationGuard({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth();
  const { currentUser, isLoadingUser } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!isLoaded || isLoadingUser) return;

    const inAuthGroup = segments[0] === '(auth)';
    const isOnboarding = segments[1] === 'onboarding';

    if (isSignedIn) {
      if (currentUser) {
        if (!currentUser.nameAr) {
          // Signed in but profile not filled in yet (needs onboarding)
          if (!isOnboarding) {
            router.replace('/(auth)/onboarding');
          }
        } else {
          // Signed in and profile is complete
          if (inAuthGroup) {
            router.replace('/(tabs)/');
          }
        }
      }
    } else {
      // Not signed in
      if (!inAuthGroup) {
        router.replace('/(auth)/welcome');
      }
    }
  }, [isSignedIn, isLoaded, currentUser, isLoadingUser, segments]);

  return <>{children}</>;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_700Bold,
    NotoSansArabic_400Regular,
    Inter_400Regular,
  });

  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    async function setupNotifications() {
      if (Platform.OS === 'web') return;
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') return;

      try {
        const tokenData = await Notifications.getExpoPushTokenAsync({
          projectId: 'placeholder-project-id', 
        });
        const token = tokenData.data;
        console.log('Expo Push Token generated:', token);
      } catch (err: any) {
        console.warn('Failed to fetch push token:', err.message);
      }
    }

    setupNotifications();
  }, []);

  if (!ready) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2D6A4F" />
      </View>
    );
  }

  return (
    <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
      <AppContextProvider>
        <InitialNavigationGuard>
          <View style={styles.container}>
            <StatusBar style="dark" backgroundColor="#FAFAF7" />
            <Slot />
          </View>
        </InitialNavigationGuard>
      </AppContextProvider>
    </ClerkProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAF7',
  },
});
