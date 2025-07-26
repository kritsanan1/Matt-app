import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { DataManager } from '@/utils/DataManager';
import { NotificationManager } from '@/utils/NotificationManager';

export default function RootLayout() {
  useFrameworkReady();

  useEffect(() => {
    // Initialize data management and notifications
    const initializeApp = async () => {
      try {
        await DataManager.initialize();
        await NotificationManager.initialize();
        await NotificationManager.scheduleMotivationalNotifications();
        await NotificationManager.scheduleCravingReminders();
      } catch (error) {
        console.error('Failed to initialize app:', error);
      }
    };

    initializeApp();
  }, []);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}