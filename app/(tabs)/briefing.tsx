import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import Svg, { Circle } from "react-native-svg";

import ScreenContainer from "../../components/ScreenContainer";
import PriorityCard from "../../components/PriorityCard";

import { colors } from "../../constants/theme";

import {
  priorityColor,
  type Email,
} from "../../data/sampleEmails";

import { useEmails } from "../../context/EmailContext";

type Priority = Email["priority"];

type BriefingPeriod =
  | "Today"
  | "This week"
  | "This month"
  | "All time";

const periods: BriefingPeriod[] = [
  "Today",
  "This week",
  "This month",
  "All time",
];

function isWithinPeriod(
  receivedAt: string,
  period: BriefingPeriod,
  now: Date
): boolean {
  if (period === "All time") return true;

  const received = new Date(receivedAt);

  if (Number.isNaN(received.getTime())) {
    return false;
  }

  const start = new Date(now);

  start.setHours(0, 0, 0, 0);

  if (period === "This week") {
    const daysSinceMonday =
      (start.getDay() + 6) % 7;

    start.setDate(
      start.getDate() - daysSinceMonday
    );
  }

  if (period === "This month") {
    start.setDate(1);
  }

  return (
    received.getTime() >= start.getTime() &&
    received.getTime() <= now.getTime()
  );
}

const categories: {
  priority: Priority;
  title: string;
  description: string;
}[] = [
  {
    priority: "Urgent",
    title: "Urgent",
    description: "Requires timely attention",
  },
  {
    priority: "Important",
    title: "Important",
    description: "Worth your attention",
  },
  {
    priority: "Low",
    title: "Low priority",
    description: "Catch up when convenient",
  },
];

function PulsarMark() {
  return (
    <Svg width={42} height={42} viewBox="0 0 48 48">
      <Circle
        cx={24}
        cy={24}
        r={21}
        fill="none"
        stroke="#7955C9"
        strokeWidth={2}
        strokeDasharray="95 37"
        rotation={-45}
        originX={24}
        originY={24}
      />

      <Circle
        cx={24}
        cy={24}
        r={14}
        fill="none"
        stroke="#B49AFF"
        strokeWidth={2}
        strokeDasharray="62 26"
        rotation={100}
        originX={24}
        originY={24}
      />

      <Circle
        cx={24}
        cy={24}
        r={6}
        fill="#D8C6FF"
      />

      <Circle
        cx={43}
        cy={15}
        r={3}
        fill="#B49AFF"
      />
    </Svg>
  );
}

export default function BriefingScreen() {
  const router = useRouter();

  const {
    emails: allEmails,
    markAsRead,
    toggleRead,
    toggleAction,
    briefingPeriod: period,
    setBriefingPeriod: setPeriod,
  } = useEmails();

  const now = new Date();

  const emails = allEmails.filter(
    (email) => isWithinPeriod(
      email.receivedAt,
      period,
      now
    )
  );

  const unreadCount = emails.filter(
    (email) => !email.isRead
  ).length;

  const urgentCount = emails.filter(
    (email) => email.priority === "Urgent"
  ).length;

  const importantCount = emails.filter(
    (email) => email.priority === "Important"
  ).length;

  const lowCount = emails.filter(
    (email) => email.priority === "Low"
  ).length;

  const pendingActions = emails.filter(
    (email) =>
      email.needsReply && !email.isCompleted
  );

  const actionCount = pendingActions.length;

  const completedCount = emails.filter(
    (email) =>
      email.needsReply && email.isCompleted
  ).length;

  const olderUrgentActions = allEmails.filter(
    (email) =>
      email.priority === "Urgent" &&
      email.needsReply &&
      !email.isCompleted &&
      !isWithinPeriod(
        email.receivedAt,
        period,
        now
      )
  );

  const [category, setCategory] =
    useState<Priority | null>(null);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selected = emails.find(
    (email) => email.id === selectedId
  );

  const urgentActions = pendingActions
    .filter((email) => email.priority === "Urgent")
    .sort((a, b) =>
      b.receivedAt.localeCompare(a.receivedAt)
    );

  const immediate = urgentActions.slice(0, 3);

  const immediateCount = immediate.length;

  const categoryEmails = emails
    .filter((email) => email.priority === category)
    .sort((a, b) =>
      b.receivedAt.localeCompare(a.receivedAt)
    );

  const categoryInfo = categories.find(
    (item) => item.priority === category
  );

  const totalActions = actionCount + completedCount;

  const progress = totalActions === 0
    ? 0
    : (completedCount / totalActions) * 100;

  const headline = immediateCount === 0
    ? "No conversations require immediate attention."
    : immediateCount === 1
      ? "1 conversation requires your immediate attention."
      : `${immediateCount} conversations require your immediate attention.`;

  function openConversation(email: Email) {
    setSelectedId(email.id);
    markAsRead(email.id);
  }

  function goBack() {
    if (selectedId !== null) {
      setSelectedId(null);
    } else {
      setCategory(null);
    }
  }

  function getStatus(email: Email) {
    if (!email.needsReply) return "No reply needed";
    if (email.isCompleted) return "Completed";
    return "Action required";
  }

  function renderConversation(email: Email) {
    const accent = priorityColor(email.priority);

    return (
      <Pressable
        key={email.id}
        accessibilityRole="button"
        accessibilityLabel={`Open ${email.subject}`}
        onPress={() => openConversation(email)}
        style={({ pressed }) => [
          pressed && { opacity: 0.75 },
        ]}
      >
        <PriorityCard
          priority={email.priority}
          contentPadding={16}
        >
          <View style={styles.column}>
            <View style={styles.row}>
              {!email.isRead && (
                <View style={styles.unreadDot} />
              )}

              <Text style={styles.sender}>
                {email.sender}
              </Text>

              <Text style={styles.meta}>
                {email.time}
              </Text>
            </View>

            <Text style={styles.subject}>
              {email.subject}
            </Text>

            <Text style={styles.detail}>
              {email.summary}
            </Text>

            <View style={styles.row}>
              <Text style={[
                styles.status,
                {
                  color: email.isCompleted
                    ? colors.success
                    : accent,
                },
              ]}>
                {getStatus(email)}
              </Text>

              <Text style={{ color: accent }}>
                {"\u203A"}
              </Text>
            </View>
          </View>
        </PriorityCard>
      </Pressable>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView
        key={selectedId ?? category ?? "overview"}
        style={styles.screen}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.kicker}>
          PRIORI / INTELLIGENCE BRIEFING
        </Text>

        {(category !== null || selectedId !== null) && (
          <Pressable
            accessibilityRole="button"
            onPress={goBack}
            style={styles.back}
          >
            <Text style={styles.backText}>
              {selectedId !== null && category !== null
                ? "\u2190 Back to category"
                : "\u2190 Back to briefing"}
            </Text>
          </Pressable>
        )}

        {selected ? (
          <>
            <Text style={styles.title}>
              {selected.subject}
            </Text>

            <Text style={styles.subtitle}>
              {selected.sender}
            </Text>

            <Text style={styles.meta}>
              {selected.senderEmail}
            </Text>

            <View style={styles.sectionSpacing}>
              <PriorityCard priority={selected.priority}>
                <View style={styles.column}>
                  <Text style={[
                    styles.label,
                    { color: priorityColor(selected.priority) },
                  ]}>
                    {selected.priority.toUpperCase()}
                  </Text>

                  <Text style={styles.sectionTitle}>
                    Conversation summary
                  </Text>

                  <Text style={styles.detail}>
                    {selected.summary}
                  </Text>

                  <Text style={styles.status}>
                    {getStatus(selected)}
                  </Text>
                </View>
              </PriorityCard>
            </View>

            <View style={styles.panel}>
              <Text style={styles.label}>
                RECOMMENDED ACTION
              </Text>

              <Text style={styles.body}>
                {selected.action}
              </Text>
            </View>

            <View style={styles.panel}>
              <Text style={styles.label}>
                ORIGINAL MESSAGE
              </Text>

              <Text style={styles.body}>
                {selected.body}
              </Text>
            </View>

            {selected.needsReply && (
              <Pressable
                accessibilityRole="button"
                style={styles.primaryButton}
                onPress={() => toggleAction(selected.id)}
              >
                <Text style={styles.primaryButtonText}>
                  {selected.isCompleted
                    ? "Reopen action"
                    : "Mark action complete"}
                </Text>
              </Pressable>
            )}

            <Pressable
              accessibilityRole="button"
              style={styles.secondaryButton}
              onPress={() => toggleRead(selected.id)}
            >
              <Text style={styles.secondaryButtonText}>
                {selected.isRead
                  ? "Mark as unread"
                  : "Mark as read"}
              </Text>
            </Pressable>
          </>
        ) : category !== null ? (
          <>
            <Text style={[
              styles.title,
              { color: priorityColor(category) },
            ]}>
              {categoryInfo?.title}.
            </Text>

            <Text style={styles.subtitle}>
              {categoryInfo?.description}
            </Text>

            <Text style={styles.categoryMeta}>
              {period} / {categoryEmails.length} conversations
            </Text>

            {categoryEmails.map(renderConversation)}

            {categoryEmails.length === 0 && (
              <View style={styles.panel}>
                <Text style={styles.detail}>
                  No conversations in this category.
                </Text>
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={styles.title}>
              Your daily briefing.
            </Text>

            <Text style={styles.subtitle}>
              Everything that matters, without the noise.
            </Text>

            <View style={styles.periodContainer}>
              <Text style={styles.periodLabel}>
                BRIEFING PERIOD
              </Text>

              <View style={styles.periodOptions}>
                {periods.map((item) => (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: period === item,
                    }}
                    onPress={() => setPeriod(item)}
                    style={[
                      styles.periodButton,
                      period === item &&
                        styles.periodButtonActive,
                    ]}
                  >
                    <Text style={[
                      styles.periodButtonText,
                      period === item &&
                        styles.periodButtonTextActive,
                    ]}>
                      {item}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.periodDescription}>
                {period === "Today"
                  ? "Messages received today"
                  : period === "This week"
                    ? "Messages received since Monday"
                    : period === "This month"
                      ? "Messages received this calendar month"
                      : "All available conversations"}
                {" / "}
                {emails.length} emails
              </Text>
            </View>

            <View style={styles.hero}>
              <View style={styles.heroHeader}>
                <PulsarMark />

                <View style={{ flex: 1 }}>
                  <Text style={styles.heroTitle}>
                    Your AI briefing
                  </Text>

                  <Text style={styles.meta}>
                    {period} / {emails.length} conversations / Demo analysis
                  </Text>
                </View>
              </View>

              <Text style={[
                styles.headline,
                {
                  color: immediateCount > 0
                    ? colors.urgent
                    : colors.success,
                },
              ]}>
                {headline}
              </Text>

              {immediate.map((email) => (
                <Pressable
                  key={email.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${email.subject}`}
                  onPress={() => openConversation(email)}
                  style={({ pressed }) => [
                    styles.immediateCard,
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <View style={styles.immediateAccent} />

                  <View style={styles.immediateContent}>
                    <Text style={styles.subject}>
                      {email.subject}
                    </Text>

                    <Text style={styles.detail}>
                      {email.action}
                    </Text>

                    <Text style={styles.meta}>
                      {email.sender} / {email.time}
                    </Text>
                  </View>

                  <Text style={styles.urgentArrow}>
                    {"\u203A"}
                  </Text>
                </Pressable>
              ))}

              {urgentActions.length > immediateCount && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setCategory("Urgent")}
                  style={{ paddingVertical: 8 }}
                >
                  <Text style={styles.urgentLink}>
                    Explore urgent conversations ({urgentActions.length} pending)
                    {" \u2192"}
                  </Text>
                </Pressable>
              )}

              {immediateCount === 0 && (
                <Text style={styles.detail}>
                  {emails.length === 0
                    ? "No emails were received during this period."
                    : actionCount === 0
                      ? "No outstanding actions in this period."
                      : "Review your remaining important and low-priority conversations."}
                </Text>
              )}

              <View style={styles.divider} />

              <Text style={styles.label}>
                YOUR OVERVIEW
              </Text>

              <Text style={styles.body}>
                Your selected period contains {urgentCount} urgent emails,
                {" "}{importantCount} important emails and
                {" "}{lowCount} low-priority emails.
                {" "}There are {actionCount} outstanding actions.
                {immediateCount > 0
                  ? " Start with the conversations highlighted above."
                  : " Review your remaining messages when convenient."}
              </Text>

              <View style={styles.stats}>
                {[
                  {
                    label: "Emails",
                    value: emails.length,
                    color: colors.text,
                  },
                  {
                    label: "Actions",
                    value: actionCount,
                    color: colors.accent,
                  },
                  {
                    label: "Immediate",
                    value: immediateCount,
                    color: colors.urgent,
                  },
                ].map((stat) => (
                  <View
                    key={stat.label}
                    style={styles.stat}
                  >
                    <Text style={[
                      styles.statNumber,
                      { color: stat.color },
                    ]}>
                      {stat.value}
                    </Text>

                    <Text style={styles.statLabel}>
                      {stat.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {olderUrgentActions.length > 0 && (
              <View style={styles.outstandingPanel}>
                <Text style={styles.outstandingLabel}>
                  OUTSIDE YOUR SELECTED PERIOD
                </Text>

                <Text style={styles.outstandingTitle}>
                  {olderUrgentActions.length} unresolved urgent
                  {" "}
                  {olderUrgentActions.length === 1
                    ? "conversation"
                    : "conversations"}
                </Text>

                <Text style={styles.detail}>
                  Other urgent conversations still need
                  attention outside this briefing period.
                </Text>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setPeriod("All time");
                    setCategory("Urgent");
                  }}
                  style={styles.outstandingButton}
                >
                  <Text style={styles.outstandingButtonText}>
                    Review all urgent conversations {"\u2192"}
                  </Text>
                </Pressable>
              </View>
            )}

            <Text style={styles.sectionTitle}>
              Explore your priorities
            </Text>

            {categories.map((item) => {
              const accent = priorityColor(item.priority);

              const count = emails.filter(
                (email) => email.priority === item.priority
              ).length;

              return (
                <Pressable
                  key={item.priority}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title}, ${count} conversations`}
                  onPress={() => setCategory(item.priority)}
                  style={({ pressed }) => [
                    pressed && { opacity: 0.75 },
                  ]}
                >
                  <PriorityCard
                    priority={item.priority}
                    contentPadding={22}
                  >
                    <View style={styles.categoryRow}>
                      <Text style={[
                        styles.categoryNumber,
                        { color: accent },
                      ]}>
                        {count}
                      </Text>

                      <View style={styles.categoryContent}>
                        <Text style={[
                          styles.categoryTitle,
                          { color: accent },
                        ]}>
                          {item.title}
                        </Text>

                        <Text style={styles.detail}>
                          {item.description}
                        </Text>

                        <Text style={[
                          styles.categoryLink,
                          { color: accent },
                        ]}>
                          View conversations
                        </Text>
                      </View>

                      <Text style={[
                        styles.arrow,
                        { color: accent },
                      ]}>
                        {"\u203A"}
                      </Text>
                    </View>
                  </PriorityCard>
                </Pressable>
              );
            })}

            <View style={styles.sectionSpacing}>
              <Text style={styles.sectionTitle}>
                Your progress
              </Text>

              <View style={styles.panel}>
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.progressNumber}>
                      {Math.round(progress)}%
                    </Text>

                    <Text style={styles.meta}>
                      Actions completed
                    </Text>
                  </View>

                  <Text style={styles.detail}>
                    {completedCount} / {totalActions}
                  </Text>
                </View>

                <View style={styles.progressTrack}>
                  <View style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]} />
                </View>

                <Text style={styles.detail}>
                  {unreadCount} unread messages
                  {" / "}
                  {actionCount} pending actions
                </Text>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => router.navigate("/action")}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>
                  Open Action Center {"\u2192"}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.footer}>
              Live demo briefing / Fictional email data
            </Text>

            <Text style={styles.footer}>
              No external AI service or email account connected.
            </Text>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  periodContainer: {
    marginBottom: 24,
    gap: 10,
  },
  periodLabel: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  periodOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    padding: 5,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 12,
  },
  periodButton: {
    flexGrow: 1,
    flexBasis: 110,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  periodButtonActive: {
    backgroundColor: colors.accentDim,
    borderColor: colors.accent,
  },
  periodButtonText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "500",
  },
  periodButtonTextActive: {
    color: "#E0CCFF",
    fontWeight: "700",
  },
  periodDescription: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 18,
  },
  outstandingPanel: {
    backgroundColor: "rgba(72,21,34,0.35)",
    borderWidth: 1,
    borderColor: colors.urgentBorder,
    borderRadius: 14,
    padding: 18,
    marginBottom: 24,
    gap: 10,
  },
  outstandingLabel: {
    color: colors.urgent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  outstandingTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  outstandingButton: {
    borderWidth: 1,
    borderColor: colors.urgentBorder,
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginTop: 5,
  },
  outstandingButtonText: {
    color: colors.urgent,
    fontSize: 12,
    fontWeight: "600",
  },
  screen: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    padding: 20,
    paddingTop: 44,
    paddingBottom: 40,
  },
  kicker: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "600",
    letterSpacing: -1,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 20,
  },
  hero: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 18,
    padding: 20,
    marginBottom: 28,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 24,
  },
  heroTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "600",
    marginBottom: 5,
  },
  headline: {
    fontSize: 23,
    fontWeight: "600",
    lineHeight: 32,
    marginBottom: 18,
  },
  immediateCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(72,21,34,0.40)",
    borderWidth: 1,
    borderColor: "rgba(255,113,133,0.12)",
    borderRadius: 10,
    padding: 13,
    gap: 12,
    marginBottom: 10,
  },
  immediateAccent: {
    width: 3,
    alignSelf: "stretch",
    borderRadius: 3,
    backgroundColor: colors.urgent,
  },
  immediateContent: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  urgentArrow: {
    color: colors.urgent,
    fontSize: 24,
  },
  urgentLink: {
    color: colors.urgent,
    fontSize: 12,
    lineHeight: 20,
  },
  subject: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
    textAlign: "left",
  },
  detail: {
    color: "#C4B9D6",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "left",
  },
  meta: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
    marginVertical: 22,
    width: "100%",
  },
  label: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  body: {
    color: "#E0D6EF",
    fontSize: 14,
    lineHeight: 24,
  },
  stats: {
    flexDirection: "row",
    gap: 8,
    marginTop: 20,
  },
  stat: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 5,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 26,
    fontWeight: "600",
  },
  statLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 5,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 14,
  },
  categoryRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  categoryNumber: {
    fontSize: 38,
    fontWeight: "600",
    minWidth: 45,
    textAlign: "center",
  },
  categoryContent: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  categoryTitle: {
    fontSize: 19,
    fontWeight: "600",
  },
  categoryLink: {
    fontSize: 11,
    marginTop: 5,
    fontWeight: "500",
  },
  arrow: {
    fontSize: 28,
  },
  categoryMeta: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 18,
  },
  column: {
    width: "100%",
    flexDirection: "column",
    alignItems: "stretch",
    gap: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  sender: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  status: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "600",
  },
  back: {
    alignSelf: "flex-start",
    paddingVertical: 12,
    marginBottom: 12,
  },
  backText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "600",
  },
  sectionSpacing: {
    marginTop: 24,
  },
  panel: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 14,
    padding: 20,
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: "700",
  },
  secondaryButton: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    marginBottom: 12,
  },
  secondaryButtonText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "600",
  },
  progressNumber: {
    color: colors.success,
    fontSize: 34,
    fontWeight: "600",
  },
  progressTrack: {
    height: 7,
    borderRadius: 6,
    backgroundColor: colors.accentDim,
    overflow: "hidden",
    marginVertical: 20,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.success,
    borderRadius: 6,
  },
  footer: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 17,
    textAlign: "center",
    marginTop: 8,
  },
});


