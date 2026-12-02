import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  colors,
  type InboxDensity,
} from "../constants/theme";

type Props = {
  value: InboxDensity;
  onChange: (density: InboxDensity) => void;
  label?: string;
};

const options: {
  value: InboxDensity;
  label: string;
}[] = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "expanded", label: "Expanded" },
];

export default function DensitySelector({
  value,
  onChange,
  label = "Inbox density",
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
      </Text>

      <View style={styles.options}>
        {options.map((option) => {
          const active = value === option.value;

          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(option.value)}
              style={[
                styles.button,
                active && styles.active,
              ]}
            >
              <Text style={[
                styles.buttonText,
                active && styles.activeText,
              ]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    marginVertical: 10,
  },
  label: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 10,
    letterSpacing: 0.5,
  },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    backgroundColor: colors.background,
    padding: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  button: {
    flexGrow: 1,
    flexBasis: 90,
    paddingHorizontal: 6,
    paddingVertical: 10,
    borderRadius: 7,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  active: {
    backgroundColor: colors.accentDim,
    borderColor: colors.accent,
  },
  buttonText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "500",
  },
  activeText: {
    color: colors.accent,
    fontWeight: "700",
  },
});
