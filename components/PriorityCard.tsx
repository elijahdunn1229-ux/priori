import type { ReactNode } from "react";
import {
  View,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type Priority = "Urgent" | "Important" | "Low";

type Props = {
  contentPadding?: number;
  priority: Priority;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const palettes = {
  Urgent: {
    background: "#301321",
    border: "#74303E",
  },
  Important: {
    background: "#14243D",
    border: "#284C79",
  },
  Low: {
    background: "#201530",
    border: "#49365E",
  },
};

export default function PriorityCard({ contentPadding = 18,
  priority,
  children,
  style,
}: Props) {
  const palette = palettes[priority];

  return (
    <View
      style={[
        styles.wrapper, { padding: contentPadding },
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    padding: 18,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
});

