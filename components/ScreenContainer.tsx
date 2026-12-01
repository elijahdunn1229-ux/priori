import { useIsFocused } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

type Props = {
  children: ReactNode;
};

export default function ScreenContainer({
  children,
}: Props) {
  const isFocused = useIsFocused();

  if (!isFocused) {
    return null;
  }

  return (
    <View style={styles.screen}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: "100%",
    height: "100%",
    backgroundColor: "transparent",
  },
});