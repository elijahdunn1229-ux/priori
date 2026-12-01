import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";

import ScreenContainer from "../../components/ScreenContainer";
import PriorityCard from "../../components/PriorityCard";
import { colors } from "../../constants/theme";
import { priorityColor } from "../../data/sampleEmails";
import { useEmails } from "../../context/EmailContext";

const priorityRank = {
  Urgent: 0,
  Important: 1,
  Low: 2,
};

export default function BriefingScreen() {
  const router = useRouter();

  const {
    emails,
    unreadCount,
    actionCount,
    completedCount,
    lowCount,
    pendingActions,
  } = useEmails();

  const [showAll, setShowAll] = useState(false);

  const urgentActions = pendingActions.filter(
    (email) => email.priority === "Urgent"
  );

  const importantActions = pendingActions.filter(
    (email) => email.priority === "Important"
  );

  const sortedActions = [...pendingActions].sort(
    (a, b) =>
      priorityRank[a.priority] -
        priorityRank[b.priority] ||
      b.receivedAt.localeCompare(a.receivedAt)
  );

  const topActions = showAll
    ? sortedActions
    : sortedActions.slice(0, 3);

  const totalActions = actionCount + completedCount;

  const progress =
    totalActions === 0
      ? 0
      : (completedCount / totalActions) * 100;

  const noResponseCount = emails.filter(
    (email) => !email.needsReply
  ).length;

  const unreadUrgentCount = emails.filter(
    (email) =>
      !email.isRead &&
      email.priority === "Urgent"
  ).length;

  const headline =
    actionCount === 0
      ? "You're all caught up."
      : actionCount === 1
        ? "One conversation needs your attention."
        : `${actionCount} conversations need your attention.`;

  const description =
    actionCount === 0
      ? "There are no outstanding recommended actions."
      : urgentActions.length > 0
        ? `${urgentActions.length} urgent ${
            urgentActions.length === 1
              ? "action is"
              : "actions are"
          } awaiting your attention. Start with these before reviewing lower-priority messages.`
        : "No urgent actions remain. Review your remaining conversations when convenient.";

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <Text style={styles.kicker}>
            PRIORI · THE BIG PICTURE
          </Text>

          <Text style={styles.title}>
            Your briefing.
          </Text>

          <Text style={styles.subtitle}>
            The important parts, without the noise.
          </Text>
        </View>

        {/* LIVE EXECUTIVE SUMMARY */}

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>
            ✦ YOUR INBOX AT A GLANCE
          </Text>

          <Text style={styles.heroTitle}>
            {headline}
          </Text>

          <Text style={styles.heroText}>
            {description}
          </Text>

          <View style={styles.divider} />

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.number}>
                {unreadCount}
              </Text>

              <Text style={styles.statLabel}>
                Unread
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text
                style={[
                  styles.number,
                  { color: colors.urgent },
                ]}
              >
                {urgentActions.length}
              </Text>

              <Text style={styles.statLabel}>
                Urgent
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text
                style={[
                  styles.number,
                  { color: colors.accent },
                ]}
              >
                {actionCount}
              </Text>

              <Text style={styles.statLabel}>
                Pending
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text
                style={[
                  styles.number,
                  { color: colors.success },
                ]}
              >
                {completedCount}
              </Text>

              <Text style={styles.statLabel}>
                Completed
              </Text>
            </View>
          </View>
        </View>

        {/* TOP PRIORITIES */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Top priorities
          </Text>

          <Text style={styles.sectionMeta}>
            {actionCount} OUTSTANDING
          </Text>
        </View>

        {topActions.map((email, index) => (
          <PriorityCard
            key={email.id}
            priority={email.priority}
          >
            <View style={styles.priorityContent}>
              <View style={styles.priorityTop}>
                <Text
                  style={[
                    styles.priorityLabel,
                    {
                      color: priorityColor(
                        email.priority
                      ),
                    },
                  ]}
                >
                  {String(index + 1).padStart(2, "0")}
                  {" · "}
                  {email.priority.toUpperCase()}
                </Text>

                <Text style={styles.sender}>
                  {email.sender}
                </Text>
              </View>

              <Text style={styles.subject}>
                {email.subject}
              </Text>

              <Text style={styles.detail}>
                {email.action}
              </Text>
            </View>
          </PriorityCard>
        ))}

        {actionCount === 0 && (
          <View style={styles.panel}>
            <Text style={styles.successTitle}>
              ✓ No outstanding actions
            </Text>

            <Text style={styles.detail}>
              New recommended actions will appear here.
            </Text>
          </View>
        )}

        {sortedActions.length > 3 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowAll(!showAll)}
            style={styles.button}
          >
            <Text style={styles.buttonText}>
              {showAll
                ? "Show fewer priorities ↑"
                : `View all ${actionCount} priorities ↓`}
            </Text>
          </Pressable>
        )}

        {actionCount > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/action")}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>
              Open Action Center →
            </Text>
          </Pressable>
        )}

        {/* ADDITIONAL INSIGHTS */}

        <Text style={styles.sectionTitle}>
          Other insights
        </Text>

        <View style={styles.panel}>
          <View style={styles.insightRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: colors.urgent },
              ]}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.insightTitle}>
                {unreadUrgentCount} unread urgent messages
              </Text>

              <Text style={styles.detail}>
                Urgent messages you have not opened yet.
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.insightRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: colors.important },
              ]}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.insightTitle}>
                {importantActions.length} important actions
              </Text>

              <Text style={styles.detail}>
                Review these after addressing urgent requests.
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.insightRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: colors.low },
              ]}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.insightTitle}>
                {lowCount} low-priority messages
              </Text>

              <Text style={styles.detail}>
                Lower-priority messages in your inbox.
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.insightRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: colors.success },
              ]}
            />

            <View style={{ flex: 1 }}>
              <Text style={styles.insightTitle}>
                {noResponseCount} messages need no reply
              </Text>

              <Text style={styles.detail}>
                Informational messages with no suggested response.
              </Text>
            </View>
          </View>
        </View>

        {/* COMPLETION PROGRESS */}

        <Text style={styles.sectionTitle}>
          Your progress
        </Text>

        <View style={styles.panel}>
          <View style={styles.progressHeader}>
            <View>
              <Text style={styles.progressNumber}>
                {Math.round(progress)}%
              </Text>

              <Text style={styles.statLabel}>
                Actions completed
              </Text>
            </View>

            <Text style={styles.progressCount}>
              {completedCount} / {totalActions}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>

          <Text style={styles.detail}>
            {actionCount === 0
              ? "All recommended actions are complete."
              : `${actionCount} actions remaining.`}
          </Text>
        </View>

        <Text style={styles.footer}>
          Live demo briefing · Generated from fictional email data
        </Text>

        <Text style={styles.footer}>
          No external AI service or email account connected.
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

  hero: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 16,
    padding: 24,
    marginBottom: 30,
  },

  heroLabel: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 16,
  },

  heroTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "600",
    lineHeight: 32,
  },

  heroText: {
    color: "#C4B9D6",
    fontSize: 15,
    lineHeight: 24,
    marginTop: 12,
  },

  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
    marginVertical: 20,
    width: "100%",
  },

  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 16,
  },

  statItem: {
    flexGrow: 1,
    minWidth: 65,
  },

  number: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "600",
  },

  statLabel: {
    color: "#C4B9D6",
    fontSize: 12,
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "600",
    marginBottom: 14,
  },

  sectionMeta: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "700",
    marginBottom: 14,
  },

  priorityContent: {
    width: "100%",
    flexDirection: "column",
    alignItems: "stretch",
  },

  priorityTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  priorityLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },

  sender: {
    color: colors.muted,
    fontSize: 12,
  },

  subject: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
    textAlign: "left",
    marginBottom: 8,
  },

  detail: {
    color: "#C4B9D6",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "left",
  },

  button: {
    padding: 13,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 9,
    backgroundColor: colors.glass,
    alignItems: "center",
    marginTop: 6,
    marginBottom: 12,
  },

  buttonText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "600",
  },

  primaryButton: {
    padding: 14,
    borderRadius: 9,
    backgroundColor: colors.accent,
    alignItems: "center",
    marginBottom: 30,
  },

  primaryButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: "700",
  },

  panel: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 16,
    padding: 22,
    marginBottom: 28,
  },

  insightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
  },

  insightTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 5,
  },

  successTitle: {
    color: colors.success,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  progressNumber: {
    color: colors.success,
    fontSize: 36,
    fontWeight: "600",
  },

  progressCount: {
    color: colors.muted,
    fontSize: 18,
    fontWeight: "500",
  },

  progressTrack: {
    height: 8,
    backgroundColor: colors.accentDim,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 22,
    marginBottom: 14,
  },

  progressFill: {
    height: "100%",
    backgroundColor: colors.success,
    borderRadius: 10,
  },

  footer: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
  },
});
