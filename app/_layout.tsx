import WorkspaceGate from "../components/WorkspaceGate";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";

import GalaxyBackground from "../components/GalaxyBackground";
import { EmailProvider } from "../context/EmailContext";

export default function RootLayout() {
  return (
    <EmailProvider>
      <View style={styles.root}>
        <GalaxyBackground />

        <StatusBar style="light" />

        <View style={styles.navigation}>
          <WorkspaceGate><Slot /></WorkspaceGate>
        </View>
      </View>
    </EmailProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: "relative",
    backgroundColor: "#06040E",
    overflow: "hidden",
  },

  navigation: {
    flex: 1,
    position: "relative",
    zIndex: 1,
    backgroundColor: "transparent",
  },
});

