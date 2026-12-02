
import type { ReactNode } from "react";
import {
    StyleSheet,
    View,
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
    center: "#100C1B",
    edge: "#591C2D",
    border: "#74303E",
  },

  Important: {
    center: "#100C1B",
    edge: "#193C65",
    border: "#284C79",
  },

  Low: {
    center: "#100C1B",
    edge: "#302040",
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
    <View style={[styles.wrapper, style]}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 12,
          border: `1px solid ${palette.border}`,
          background: `radial-gradient(
            ellipse at center,
            ${palette.center} 15%,
            ${palette.center} 40%,
            ${palette.edge} 100%
          )`,
          padding: contentPadding,
          boxSizing: "border-box",
          width: "100%",
        }}
      >
        {children}
      </div>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
    width: "100%",
  },
});

