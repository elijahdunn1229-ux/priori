import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors } from "../constants/theme";

import {
  getBackendHealth,
  type BackendHealth,
} from "../services/api";

type ConnectionStatus =
  | "checking"
  | "online"
  | "offline";

export default function SystemStatus() {
  const [status, setStatus] =
    useState<ConnectionStatus>("checking");

  const [health, setHealth] =
    useState<BackendHealth | null>(null);

  const [lastChecked, setLastChecked] =
    useState<string | null>(null);

  const [checking, setChecking] =
    useState(true);

  const [refresh, setRefresh] =
    useState(0);

  useEffect(() => {
    let active = true;
    let inFlight = false;

    async function checkConnection() {
      if (!active || inFlight) return;

      inFlight = true;
      setChecking(true);

      try {
        const result = await getBackendHealth();

        if (!active) return;

        setHealth(result);
        setStatus("online");
      } catch {
        if (!active) return;

        setHealth(null);
        setStatus("offline");
      } finally {
        inFlight = false;

        if (active) {
          setChecking(false);

          setLastChecked(
            new Date().toLocaleTimeString()
          );
        }
      }
    }

    void checkConnection();

    const interval = setInterval(() => {
      void checkConnection();
    }, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [refresh]);

  const statusColor =
    status === "online"
      ? colors.success
      : status === "offline"
        ? colors.urgent
        : colors.accent;

  const statusLabel =
    status === "online"
      ? "Online"
      : status === "offline"
        ? "Offline"
        : "Checking";

  const rows = [
    {
      label: "API version",
      value: health?.version ?? "Unavailable",
    },
    {
      label: "Environment",
      value: health?.environment ?? "Unavailable",
    },
    {
      label: "Database",
      value: "Not connected",
    },
    {
      label: "Gmail integration",
      value: "Not connected",
    },
    {
      label: "AI engine",
      value: "Not connected",
    },
  ];

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>
            Backend connection
          </Text>

          <Text style={styles.detail}>
            PRIORI local API service
          </Text>
        </View>

        <View style={styles.status}>
          <View
            style={[
              styles.dot,
              { backgroundColor: statusColor },
            ]}
          />

          <Text
            style={[
              styles.statusText,
              { color: statusColor },
            ]}
          >
            {statusLabel}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {rows.map((row) => (
        <View key={row.label} style={styles.row}>
          <Text style={styles.detail}>
            {row.label}
          </Text>

          <Text style={styles.value}>
            {row.value}
          </Text>
        </View>
      ))}

      {status === "offline" && (
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            The backend is currently unavailable.
            Your local demo workspace remains usable.
          </Text>
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        disabled={checking}
        onPress={() => setRefresh((value) => value + 1)}
        style={[
          styles.button,
          checking && { opacity: 0.6 },
        ]}
      >
        {checking ? (
          <ActivityIndicator
            size="small"
            color={colors.accent}
          />
        ) : (
          <Text style={styles.buttonText}>
            Check connection
          </Text>
        )}
      </Pressable>

      <Text style={styles.footer}>
        {lastChecked
          ? `Last checked: ${lastChecked}`
          : "Checking backend availability"}
      </Text>

      <Text style={styles.footer}>
        Automatic checks every 15 seconds.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 5,
  },

  detail: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
  },

  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 13,
    fontWeight: "600",
  },

  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
    marginVertical: 4,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 3,
  },

  value: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "500",
  },

  button: {
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentDim,
    borderRadius: 10,
    padding: 13,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },

  buttonText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "600",
  },

  warning: {
    borderWidth: 1,
    borderColor: colors.urgentBorder,
    backgroundColor: colors.urgentEdge,
    padding: 12,
    borderRadius: 10,
  },

  warningText: {
    color: colors.urgent,
    fontSize: 12,
    lineHeight: 20,
  },

  footer: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
  },
});
