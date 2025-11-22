import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { I18nManager, Platform } from 'react-native';

interface User {
  name: string;
  email: string;
  phone?: string;
  country?: string;
  profilePhoto?: string;
  language: 'ar';
  locationPermissionGranted?: boolean;
}

const USER_STORAGE_KEY = '@goai:user';

export const [UserProvider, useUser] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (stored) {
        const userData = JSON.parse(stored);
        setUser(userData);
        
        // Force Arabic language and RTL
        userData.language = 'ar';
        const isRTL = true;
        // Force RTL for Arabic
        if (Platform.OS === 'web') {
          if (typeof document !== 'undefined') {
            document.documentElement.setAttribute('dir', 'rtl');
            document.documentElement.style.direction = 'rtl';
          }
        } else {
          I18nManager.allowRTL(true);
          I18nManager.forceRTL(true);
        }
      } else {
        // Set default guest user with Arabic language
        const defaultUser: User = {
          name: 'ضيف',
          email: 'guest@goaiapp.com',
          language: 'ar', // Force Arabic
        };
        setUser(defaultUser);
        await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(defaultUser));
        
        // Force RTL for Arabic
        if (Platform.OS === 'web') {
          if (typeof document !== 'undefined') {
            document.documentElement.setAttribute('dir', 'rtl');
            document.documentElement.style.direction = 'rtl';
          }
        } else {
          I18nManager.allowRTL(true);
          I18nManager.forceRTL(true);
        }
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = useCallback(async (updates: Partial<User>) => {
    const updatedUser = { ...user, ...updates } as User;
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      
      // Force Arabic language for any updates
      updatedUser.language = 'ar';
      
      // Always ensure RTL is enabled
      if (Platform.OS === 'web') {
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('dir', 'rtl');
          document.documentElement.style.direction = 'rtl';
        }
      } else {
        I18nManager.allowRTL(true);
        I18nManager.forceRTL(true);
      }
      
      setUser(updatedUser);
    } catch (error) {
      console.error('Failed to update user:', error);
    }
  }, [user]);

  const deleteAccount = useCallback(async () => {
    try {
      await AsyncStorage.multiRemove([USER_STORAGE_KEY, '@goai:bookings', '@goai:theme']);
      setUser(null);
    } catch (error) {
      console.error('Failed to delete account:', error);
    }
  }, []);

  const setLocationPermission = useCallback(async (granted: boolean) => {
    const updatedUser = { ...user, locationPermissionGranted: granted } as User;
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (error) {
      console.error('Failed to update location permission:', error);
    }
  }, [user]);

  return useMemo(() => ({
    user,
    updateUser,
    deleteAccount,
    setLocationPermission,
    isLoading,
  }), [user, updateUser, deleteAccount, setLocationPermission, isLoading]);
});
