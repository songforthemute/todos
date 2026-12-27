import { MAX_SUBTASK_DEPTH } from "@todos/core";
import { StyleSheet, Text, View } from "react-native";

export function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>todos (macOS Desktop)</Text>
      <Text style={styles.subtitle}>v0.1.0 ready (max subtask depth: {MAX_SUBTASK_DEPTH})</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "600",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
  },
});
