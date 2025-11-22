import { View, Text, StyleSheet, ActivityIndicator, Animated } from "react-native";
import { useEffect, useRef } from "react";
import { useUser } from '@/providers/UserProvider';

export default function MinimalTransition() {
  const fade = useRef(new Animated.Value(0)).current;
  const { user } = useUser();
  const language = 'ar'; // Force Arabic language only
  const loadingText = language === 'ar' ? 'جارٍ التحميل...' : 'Loading...';

  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fade }]}>
      <ActivityIndicator size="small" color="#1C1C1E" />
      <Text style={styles.text}>{loadingText}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    marginTop: 12,
    fontSize: 14,
    color: "#555",
    letterSpacing: 0.2,
  },
});
