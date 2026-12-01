
import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors } from "../../constants/theme";

const symbols: Record<string, string> = {
  index: "\u25A4",
  action: "\u2197",
  briefing: "\u25CC",
  search: "\u2315",
  settings: "\u2699",
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,

        sceneStyle: {
          backgroundColor: "transparent",
        },

        tabBarActiveTintColor: "#E0CCFF",
        tabBarInactiveTintColor: "#B5A6CC",

        tabBarStyle: {
          backgroundColor: "rgba(9, 6, 17, 0.88)",
          borderTopColor: colors.glassBorder,
          borderTopWidth: 1,
          height: 66,
          paddingTop: 8,
          paddingBottom: 8,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },

        tabBarIcon: ({ color }) => (
          <Text
            style={{
              color,
              fontSize: 20,
            }}
          >
            {symbols[route.name] ?? "\u00B7"}
          </Text>
        ),
      })}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Inbox" }}
      />

      <Tabs.Screen
        name="action"
        options={{ title: "Action" }}
      />

      <Tabs.Screen
        name="briefing"
        options={{ title: "Briefing" }}
      />

      <Tabs.Screen
        name="search"
        options={{ title: "Search" }}
      />

      <Tabs.Screen
        name="settings"
        options={{ title: "Settings" }}
      />
    </Tabs>
  );
}
