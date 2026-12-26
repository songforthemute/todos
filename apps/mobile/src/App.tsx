import { MAX_SUBTASK_DEPTH } from "@todos/core";
import { SafeAreaView, StyleSheet, Text } from "react-native";

export function App() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>todos (Mobile)</Text>
      <Text style={styles.subtitle}>v0.1.0 ready (max subtask depth: {MAX_SUBTASK_DEPTH})</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
});
