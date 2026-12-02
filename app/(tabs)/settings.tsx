import SystemStatus from "../../components/SystemStatus";
import DensitySelector from "../../components/DensitySelector";
import { useEmails } from "../../context/EmailContext";


import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import ScreenContainer from "../../components/ScreenContainer";
import { colors } from "../../constants/theme";

type SettingRowProps = {
  title: string;
  detail: string;
  symbol: string;
};

function SettingRow({
  title,
  detail,
  symbol,
}: SettingRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}>
        <Text style={styles.icon}>
          {symbol}
        </Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>
          {title}
        </Text>

        <Text style={styles.detail}>
          {detail}
        </Text>
      </View>

      <Text style={styles.chevron}>
        ›
      </Text>
    </View>
  );
}

export default function SettingsScreen() {
  const {
    desktopDensity,
    mobileDensity,
    setDesktopDensity,
    setMobileDensity,
  } = useEmails();
  return (
    <ScreenContainer>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>
            PRIORI · PREFERENCES
          </Text>

          <Text style={styles.title}>
            Settings.
          </Text>

          <Text style={styles.subtitle}>
            Make your workspace your own.
          </Text>
        </View>

        {/* PROFILE */}

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              P
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.profileTitle}>
              PRIORI Demo
            </Text>

            <Text style={styles.detail}>
              No account connected
            </Text>
          </View>

          <View style={styles.demoBadge}>
            <Text style={styles.demoText}>
              DEMO
            </Text>
          </View>
        </View>

        <Text style={styles.section}>
          System status
        </Text>

        <SystemStatus />

        {/* GENERAL */}

        <Text style={styles.section}>
          General
        </Text>

        <View style={styles.panel}>
          <SettingRow
            symbol="◈"
            title="Priority preferences"
            detail="Choose what deserves attention"
          />

          <View style={styles.divider} />

          <SettingRow
            symbol="◉"
            title="Notifications"
            detail="Manage important alerts"
          />

          <View style={styles.divider} />

          <SettingRow
            symbol="✦"
            title="Appearance"
            detail="Nebula V3 · Animated galaxy"
          />

          <View style={styles.divider} />

          <View style={{ paddingVertical: 14 }}>
            <Text style={styles.rowTitle}>
              Inbox density
            </Text>

            <Text style={styles.detail}>
              Customize your desktop and mobile layouts independently.
            </Text>

            <DensitySelector
              label="Desktop density"
              value={desktopDensity}
              onChange={setDesktopDensity}
            />

            <DensitySelector
              label="Mobile density"
              value={mobileDensity}
              onChange={setMobileDensity}
            />
          </View>
        </View>

        {/* PRIVACY */}

        <Text style={styles.section}>
          Accounts & privacy
        </Text>

        <View style={styles.panel}>
          <SettingRow
            symbol="◎"
            title="Connected accounts"
            detail="No accounts connected"
          />

          <View style={styles.divider} />

          <SettingRow
            symbol="◇"
            title="Data and privacy"
            detail="Review data handling"
          />

          <View style={styles.divider} />

          <SettingRow
            symbol="✓"
            title="Human approval"
            detail="No automated email sending"
          />
        </View>

        {/* ABOUT */}

        <Text style={styles.section}>
          About PRIORI
        </Text>

        <View style={styles.aboutPanel}>
          <Text style={styles.aboutTitle}>
            PRIORI
          </Text>

          <Text style={styles.aboutSubtitle}>
            Intelligence without the noise.
          </Text>

          <View style={styles.divider} />

          <Text style={styles.aboutDetail}>
            Nebula Workspace
          </Text>

          <Text style={styles.detail}>
            Phase 3.1 · Early development build
          </Text>
        </View>

        <Text style={styles.note}>
          Inbox density controls are active.
          Demo workspace preferences are saved locally.
          Backend connection checks are active. Other settings are preview-only.
        </Text>

        <Text style={styles.version}>
          PRIORI · EARLY DEVELOPMENT BUILD
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "transparent",
  },

  content: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    padding: 24,
    paddingTop: 48,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 30,
  },

  kicker: {
    color: colors.accent,
    fontSize: 11,
    letterSpacing: 1.5,
    fontWeight: "700",
    marginBottom: 14,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "600",
    letterSpacing: -1,
  },

  subtitle: {
    color: "#C4B9D6",
    fontSize: 15,
    marginTop: 8,
  },

  profile: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.glass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: 22,
  },

  avatar: {
    width: 54,
    height: 54,
    borderRadius: 15,
    backgroundColor: colors.accentDim,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },

  avatarText: {
    color: "#E0CCFF",
    fontSize: 26,
    fontWeight: "700",
  },

  profileTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 6,
  },

  detail: {
    color: "#C4B9D6",
    fontSize: 13,
    lineHeight: 20,
  },

  demoBadge: {
    backgroundColor: "rgba(180,154,255,0.12)",
    borderRadius: 7,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  demoText: {
    color: "#E0CCFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  section: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "600",
    marginTop: 30,
    marginBottom: 14,
  },

  panel: {
    backgroundColor: colors.glass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: 20,
    paddingVertical: 4,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
  },

  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "rgba(180,154,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },

  icon: {
    color: "#D4BCFF",
    fontSize: 19,
  },

  rowTitle: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 5,
  },

  chevron: {
    color: "#A99CBE",
    fontSize: 24,
    marginLeft: 12,
  },

  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
  },

  aboutPanel: {
    backgroundColor: colors.glass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: 24,
  },

  aboutTitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "700",
    letterSpacing: 4,
  },

  aboutSubtitle: {
    color: "#C4B9D6",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
  },

  aboutDetail: {
    color: "#D4BCFF",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 6,
  },

  note: {
    color: "#A99CBE",
    fontSize: 12,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 24,
  },

  version: {
    color: "#A99CBE",
    fontSize: 10,
    letterSpacing: 1.5,
    textAlign: "center",
    marginTop: 20,
  },
});

