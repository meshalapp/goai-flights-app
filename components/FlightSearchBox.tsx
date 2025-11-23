import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

export default function FlightSearchBox() {
  const router = useRouter();

  return (
    <Pressable style={styles.box} onPress={() => router.push("/flights")}>
      <Text style={styles.title}>البحث عن الرحلات</Text>
      <Text style={styles.subtitle}>اضغط هنا لبدء البحث عن رحلات الطيران</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: "100%",
    backgroundColor: "#f2f4f7",
    padding: 20,
    borderRadius: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "right",
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
    opacity: 0.7,
    textAlign: "right",
  },
});
