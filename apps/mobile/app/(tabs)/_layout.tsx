import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#2D6A4F',
        tabBarInactiveTintColor: '#888888',
        tabBarStyle: {
          backgroundColor: '#FAFAF7',
          borderTopWidth: 1,
          borderTopColor: '#E0E0DB',
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'Cairo_700Bold',
          fontSize: 12,
        },
        headerStyle: {
          backgroundColor: '#FAFAF7',
          borderBottomWidth: 1,
          borderBottomColor: '#E0E0DB',
        },
        headerTitleStyle: {
          fontFamily: 'Cairo_700Bold',
          fontSize: 18,
          color: '#2D6A4F',
        },
        headerTitleAlign: 'center',
      }}
    >
      {/* 1. Home */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
          ),
          headerTitle: 'غذاء غذاء 🥗',
        }}
      />

      {/* 2. Meals */}
      <Tabs.Screen
        name="meals"
        options={{
          title: 'وجباتي',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={24} color={color} />
          ),
          headerTitle: 'سجل الوجبات 🍽️',
        }}
      />

      {/* 3. Gym */}
      <Tabs.Screen
        name="gym"
        options={{
          title: 'الجيم',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'barbell' : 'barbell-outline'} size={24} color={color} />
          ),
          headerTitle: 'صالة التمرين 🏋️',
        }}
      />

      {/* 4. AI Chat */}
      <Tabs.Screen
        name="ai-chat"
        options={{
          title: 'غذاء AI',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={24} color={color} />
          ),
          headerTitle: 'الدردشة الذكية غذاء ✨',
        }}
      />

      {/* 5. More */}
      <Tabs.Screen
        name="more"
        options={{
          title: 'المزيد',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'grid' : 'grid-outline'} size={24} color={color} />
          ),
          headerTitle: 'المزيد من الخيارات ⚙️',
        }}
      />
    </Tabs>
  );
}
