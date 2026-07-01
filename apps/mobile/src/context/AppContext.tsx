import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, Animated, Easing, Dimensions, Platform, TouchableOpacity } from 'react-native';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { apiRequest, API_BASE_URL } from '@workspace/shared';
import { Ionicons } from '@expo/vector-icons';

interface UserProfile {
  id: string;
  email: string;
  nameAr: string | null;
  nameEn: string | null;
  gender: string;
  birthDate: string;
  heightCm: number;
  weightKg: number;
  goalType: string;
  activityLevel: string;
  subscriptionTier: 'FREE' | 'STANDARD' | 'PREMIUM';
  diabetesMode: boolean;
  anemiaMode: boolean;
  ramadanMode: boolean;
}

interface ToastMessage {
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextType {
  currentUser: UserProfile | null;
  isApiReachable: boolean;
  isLoadingUser: boolean;
  refetchUser: () => Promise<void>;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppContextProvider({ children }: { children: React.ReactNode }) {
  const { isSignedIn, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isApiReachable, setIsApiReachable] = useState(true);
  const [isLoadingUser, setIsLoadingUser] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  
  // Animation value for Toast
  const slideAnim = useRef(new Animated.Value(-100)).current;

  // Refetch user details
  const refetchUser = useCallback(async () => {
    if (!isSignedIn) {
      setCurrentUser(null);
      return;
    }
    setIsLoadingUser(true);
    try {
      const token = await getToken();
      const profile = await apiRequest<UserProfile>('/users/me', { method: 'GET' }, token || undefined);
      setCurrentUser(profile);
    } catch (err) {
      console.warn('Failed to load user profile in context:', err);
    } finally {
      setIsLoadingUser(false);
    }
  }, [isSignedIn, getToken]);

  // Check API reachability
  const checkApi = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/foods/categories`, { method: 'GET' });
      if (response.ok) {
        setIsApiReachable(true);
      } else {
        setIsApiReachable(false);
      }
    } catch (err) {
      setIsApiReachable(false);
    }
  }, []);

  // Poll API connectivity every 30s
  useEffect(() => {
    checkApi();
    const interval = setInterval(checkApi, 30000);
    return () => clearInterval(interval);
  }, [checkApi]);

  // Fetch user profile on auth state change
  useEffect(() => {
    if (isSignedIn) {
      refetchUser();
    } else {
      setCurrentUser(null);
    }
  }, [isSignedIn, refetchUser]);

  // Toast animation trigger
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type });
    slideAnim.setValue(-100);
    
    Animated.sequence([
      Animated.timing(slideAnim, {
        toValue: 50,
        duration: 350,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.delay(2500),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      })
    ]).start(() => {
      setToast(null);
    });
  }, [slideAnim]);

  return (
    <AppContext.Provider value={{
      currentUser,
      isApiReachable,
      isLoadingUser,
      refetchUser,
      showToast
    }}>
      {children}
      
      {/* Absolute Offline Yellow Banner */}
      {!isApiReachable && (
        <View style={styles.offlineBanner}>
          <Ionicons name="cloud-offline-outline" size={16} color="#856404" />
          <Text style={styles.offlineText}>لا يمكن الاتصال بالخادم - تحقق من الاتصال بالإنترنت</Text>
        </View>
      )}

      {/* Animated Top Toast notification */}
      {toast && (
        <Animated.View style={[
          styles.toastContainer,
          toast.type === 'success' && styles.successToast,
          toast.type === 'error' && styles.errorToast,
          toast.type === 'info' && styles.infoToast,
          { transform: [{ translateY: slideAnim }] }
        ]}>
          <Text style={styles.toastText}>{toast.message}</Text>
          <Ionicons 
            name={toast.type === 'success' ? 'checkmark-circle' : toast.type === 'error' ? 'alert-circle' : 'information-circle'} 
            size={18} 
            color="#FFF" 
          />
        </Animated.View>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppContextProvider');
  }
  return context;
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  offlineBanner: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 44 : 24,
    left: 0,
    right: 0,
    backgroundColor: '#FFF3CD',
    borderColor: '#FFEEBA',
    borderBottomWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 20,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 9999,
  },
  offlineText: {
    color: '#856404',
    fontSize: 12,
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'center',
  },
  toastContainer: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    zIndex: 10000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  successToast: {
    backgroundColor: '#2D6A4F',
  },
  errorToast: {
    backgroundColor: '#E63946',
  },
  infoToast: {
    backgroundColor: '#343A40',
  },
  toastText: {
    color: '#FFF',
    fontSize: 13,
    fontFamily: 'NotoSansArabic_400Regular',
    textAlign: 'right',
  },
});
