import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import PriorityCard from "../../components/PriorityCard";
import ScreenContainer from "../../components/ScreenContainer";
import { colors } from "../../constants/theme";
import { priorityColor } from "../../data/sampleEmails";
import { useEmails } from "../../context/EmailContext";

type ActionFilter = "Pending" | "Completed" | "All";

const priorityRank = {
  Urgent: 0,
  Important: 1,
  Low: 2,
};

export default function ActionScreen() {
  const {
    emails,
    pendingActions,
    completedActions,
    actionCount,
    completedCount,
    toggleAction,
  } = useEmails();

  const [filter, setFilter] =
    useState<ActionFilter>("Pending");

  const filters: ActionFilter[] = [
    "Pending",
    "Completed",
    "All",
  ];

  const urgentCount = pendingActions.filter(
    (email) => email.priority === "Urgent"
  ).length;

  const importantCount = pendingActions.filter(
    (email) => email.priority === "Important"
  ).length;

  const source =
    filter === "Pending"
      ? pendingActions
      : filter === "Completed"
        ? completedActions
        : emails.filter((email) => email.needsReply);

  const tasks = [...source].sort(
    (a, b) =>
      Number(a.isCompleted) - Number(b.isCompleted) ||
      priorityRank[a.priority] - priorityRank[b.priority]
  );

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <Text style={styles.kicker}>
            PRIORI · NEXT STEPS
          </Text>

          <Text style={styles.title}>
            Action center.
          </Text>

          <Text style={styles.subtitle}>
            Focus on what needs your attention.
          </Text>
        </View>

        {/* LIVE ACTION OVERVIEW */}

        <View style={styles.panel}>
          <Text style={styles.label}>
            YOUR ACTIONS
          </Text>

          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Text style={styles.number}>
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
                  { color: colors.urgent },
                ]}
              >
                {urgentCount}
              </Text>

              <Text style={styles.statLabel}>
                Urgent
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text
                style={[
                  styles.number,
                  { color: colors.important },
                ]}
              >
                {importantCount}
              </Text>

              <Text style={styles.statLabel}>
                Important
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

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${
                    actionCount + completedCount === 0
                      ? 0
                      : (completedCount /
                          (actionCount + completedCount)) *
                        100
                  }%`,
                },
              ]}
            />
          </View>

          <Text style={styles.progressLabel}>
            {completedCount} of{" "}
            {actionCount + completedCount} actions completed
          </Text>
        </View>

        {/* ACTION FILTERS */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {filter === "Pending"
              ? "Pending responses"
              : filter === "Completed"
                ? "Completed actions"
                : "All actions"}
          </Text>

          <Text style={styles.label}>
            {tasks.length} ACTIONS
          </Text>
        </View>

        <View style={styles.filters}>
          {filters.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{
                selected: filter === item,
              }}
              onPress={() => setFilter(item)}
              style={[
                styles.filter,
                filter === item && styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item && {
                    color: colors.accent,
                  },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ACTION CARDS */}

        {tasks.map((email) => (
          <PriorityCard
            key={email.id}
            priority={email.priority}
          ><View style={styles.cardContent}>
            <View style={styles.emailTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {email.initials}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.sender}>
                  {email.sender}
                </Text>

                <Text style={styles.time}>
                  {email.time}
                </Text>
              </View>

              <Text
                style={[
                  styles.priority,
                  {
                    color: priorityColor(email.priority),
                  },
                ]}
              >
                ● {email.priority}
              </Text>
            </View>

            <Text style={styles.subject}>
              {email.subject}
            </Text>

            <Text style={styles.actionLabel}>
              RECOMMENDED ACTION
            </Text>

            <Text style={styles.action}>
              {email.action}
            </Text>

            <Text
              style={[
                styles.tag,
                email.isCompleted && {
                  color: colors.success,
                },
              ]}
            >
              {email.isCompleted
                ? "✓ ACTION COMPLETED"
                : "RESPONSE NEEDED"}
            </Text>

            <View style={styles.divider} />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                email.isCompleted
                  ? `Undo completion for ${email.subject}`
                  : `Complete action for ${email.subject}`
              }
              onPress={() => toggleAction(email.id)}
              style={({ pressed }) => [
                styles.actionButton,
                email.isCompleted &&
                  styles.completedButton,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text
                style={[
                  styles.actionButtonText,
                  email.isCompleted && {
                    color: colors.success,
                  },
                ]}
              >
                {email.isCompleted
                  ? "↶ Undo completion"
                  : "✓ Mark action complete"}
              </Text>
            </Pressable>
          </View></PriorityCard>
        ))}

        {/* EMPTY STATE */}

        {tasks.length === 0 && (
          <View style={styles.emptyPanel}>
            <Text style={styles.emptyIcon}>
              {filter === "Pending" ? "✓" : "○"}
            </Text>

            <Text style={styles.emptyTitle}>
              {filter === "Pending"
                ? "You're all caught up."
                : filter === "Completed"
                  ? "No completed actions yet."
                  : "No actions available."}
            </Text>

            <Text style={styles.emptyText}>
              {filter === "Pending"
                ? "There are no outstanding actions."
                : filter === "Completed"
                  ? "Completed actions will appear here."
                  : "New recommended actions will appear here."}
            </Text>
          </View>
        )}

        <Text style={styles.note}>
          Suggestions only. You stay in control of every reply.
        </Text>

        <Text style={styles.footer}>
          Fictional sample messages · No account connected
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cardContent: {
    width: "100%",
    flexDirection: "column",
    alignItems: "stretch",
    alignSelf: "stretch",
  },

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

  panel: {
    backgroundColor: colors.glass,
    borderRadius: 16,
    padding: 22,
    marginBottom: 26,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },

  label: {
    color: "#C4B9D6",
    fontSize: 11,
    letterSpacing: 1.2,
    fontWeight: "700",
    marginBottom: 8,
  },

  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 16,
    marginTop: 14,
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

  progressTrack: {
    height: 6,
    backgroundColor: colors.accentDim,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 24,
  },

  progressFill: {
    height: "100%",
    backgroundColor: colors.success,
    borderRadius: 10,
  },

  progressLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 10,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "600",
  },

  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 18,
  },

  filter: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },

  activeFilter: {
    backgroundColor: colors.accentDim,
    borderColor: colors.accent,
  },

  filterText: {
    color: "#C4B9D6",
    fontSize: 13,
    fontWeight: "500",
  },

  emailTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(180,154,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(180,154,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  avatarText: {
    color: "#E0CCFF",
    fontSize: 12,
    fontWeight: "700",
  },

  sender: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "left",
  },

  time: {
    color: "#A99CBE",
    fontSize: 12,
    marginTop: 4,
    textAlign: "left",
  },

  priority: {
    fontSize: 12,
    fontWeight: "600",
  },

  subject: {
    color: "#F5F0FF",
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 14,
    textAlign: "left",
    alignSelf: "stretch",
    width: "100%",
  },

  actionLabel: {
    color: "#B49AFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 7,
    textAlign: "left",
    width: "100%",
  },

  action: {
    color: "#C4B9D6",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "left",
    width: "100%",
  },

  tag: {
    color: "#D4BCFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 15,
    textAlign: "left",
    width: "100%",
  },

  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
    marginVertical: 16,
    width: "100%",
  },

  actionButton: {
    backgroundColor: "rgba(180,154,255,0.12)",
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
    width: "100%",
  },

  actionButtonText: {
    color: "#E0CCFF",
    fontSize: 13,
    fontWeight: "600",
  },

  completedButton: {
    backgroundColor: "rgba(117,213,172,0.08)",
    borderColor: colors.success,
  },

  emptyPanel: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 16,
    padding: 40,
    alignItems: "center",
  },

  emptyIcon: {
    color: colors.success,
    fontSize: 40,
    marginBottom: 14,
  },

  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "600",
    textAlign: "center",
  },

  emptyText: {
    color: colors.muted,
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
  },

  note: {
    color: "#C4B9D6",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 18,
    textAlign: "center",
  },

  footer: {
    color: "#A99CBE",
    fontSize: 11,
    marginTop: 12,
    textAlign: "center",
  },
});

