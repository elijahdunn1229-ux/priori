import { useEffect, useState } from "react";
import { Tabs } from "expo-router";
import { Text, useWindowDimensions } from "react-native";
import { colors, layout } from "../../constants/theme";

const symbols: Record<string, string> = {
  index: "\u25A4",
  action: "\u2197",
  briefing: "\u25CC",
  search: "\u2315",
  settings: "\u2699",
};

export default function TabLayout() {
  const { width } = useWindowDimensions();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isDesktop =
    hasMounted && width >= layout.desktopBreakpoint;

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: {
          backgroundColor: "transparent",
        },
        tabBarPosition: isDesktop ? "left" : "bottom",
        tabBarVariant: "uikit",
        tabBarLabelPosition: isDesktop
          ? "beside-icon"
          : "below-icon",
        tabBarActiveTintColor: "#E0CCFF",
        tabBarInactiveTintColor: "#B5A6CC",
        tabBarActiveBackgroundColor: isDesktop
          ? "rgba(180,154,255,0.13)"
          : "transparent",
        tabBarStyle: isDesktop
          ? {
              width: layout.sidebarWidth,
              minWidth: layout.sidebarWidth,
              maxWidth: layout.sidebarWidth,
              flexShrink: 0,
              flexGrow: 0,
              backgroundColor: "rgba(9,6,17,0.88)",
              borderRightColor: colors.glassBorder,
              borderRightWidth: 1,
              borderTopWidth: 0,
              paddingTop: 48,
              paddingHorizontal: 10,
              paddingBottom: 20,
            }
          : {
              backgroundColor: "rgba(9,6,17,0.88)",
              borderTopColor: colors.glassBorder,
              borderTopWidth: 1,
              height: 66,
              paddingTop: 8,
              paddingBottom: 8,
            },
        tabBarItemStyle: isDesktop
          ? {
              minHeight: 48,
              borderRadius: 10,
              marginBottom: 8,
            }
          : {},
        tabBarLabelStyle: {
          fontSize: isDesktop ? 14 : 11,
          fontWeight: "600",
        },
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: 20 }}>
            {symbols[route.name] ?? "\u00B7"}
          </Text>
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Inbox" }} />
      <Tabs.Screen name="action" options={{ title: "Action" }} />
      <Tabs.Screen name="briefing" options={{ title: "Briefing" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
      <Tabs.Screen name="settings" options={{ title: "Settings" }} />
    </Tabs>
  );
}


