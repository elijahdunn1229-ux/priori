import type { ReactNode } from "react";

import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useEmails } from "../context/EmailContext";
import { colors } from "../constants/theme";

export default function WorkspaceGate({
  children,
}: {
  children: ReactNode;
}) {
  const { isHydrated, storageError } = useEmails();

  if (!isHydrated) {
    return (
      <View style={styles.loading}>
        <Text style={styles.brand}>
          P R I O R I
        </Text>

        <ActivityIndicator
          size="large"
          color={colors.accent}
        />

        <Text style={styles.title}>
          Preparing your workspace.
        </Text>

        <Text style={styles.detail}>
          Restoring your preferences and conversations.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {storageError && (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            {storageError}
          </Text>
        </View>
      )}

      <View style={styles.container}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 0,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 20,
  },
  brand: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 4,
    marginBottom: 20,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "600",
    textAlign: "center",
  },
  detail: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
  },
  warning: {
    padding: 10,
    backgroundColor: colors.urgentEdge,
    borderBottomWidth: 1,
    borderBottomColor: colors.urgentBorder,
  },
  warningText: {
    color: colors.urgent,
    fontSize: 12,
    textAlign: "center",
  },
});
