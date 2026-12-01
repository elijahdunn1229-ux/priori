
import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import PriorityCard from "../../components/PriorityCard";
import ScreenContainer from "../../components/ScreenContainer";
import { colors } from "../../constants/theme";
import { priorityColor, type Email } from "../../data/sampleEmails";
import { useEmails } from "../../context/EmailContext";


type Filter = "All" | "Urgent" | "Important" | "Low";

export default function InboxScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    emailId?: string;
    source?: string;
    requestId?: string;
  }>();

  const handledRequest = useRef<string | null>(null);
  const [openedFromSearch, setOpenedFromSearch] = useState(false);
  const {
    emails,
    unreadCount,
    actionCount,
    urgentCount,
    markAsRead,
    markAsUnread,
    toggleAction,
    updateDraft,
    getDraft,
  } = useEmails();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("All");

  useEffect(() => {
    const emailId = params.emailId;
    const requestId = params.requestId;

    if (!emailId || !requestId) return;
    if (handledRequest.current === requestId) return;

    const email = emails.find(
      (item) => item.id === emailId
    );

    if (!email) return;

    handledRequest.current = requestId;

    setSelectedId(email.id);
    setOpenedFromSearch(params.source === "search");
    markAsRead(email.id);
  }, [
    params.emailId,
    params.requestId,
    params.source,
    emails,
    markAsRead,
  ]);

  function closeEmail() {
    setSelectedId(null);
    setOpenedFromSearch(false);

    router.setParams({
      emailId: "",
      source: "",
      requestId: "",
    });

    if (openedFromSearch) {
      router.navigate("/search");
    }
  }

  const selected = emails.find(
    (email) => email.id === selectedId
  );

  const filters: Filter[] = [
    "All",
    "Urgent",
    "Important",
    "Low",
  ];

  const visibleEmails = emails.filter(
    (email) =>
      filter === "All" || email.priority === filter
  );

  function openEmail(email: Email) {
    setOpenedFromSearch(false);
    setSelectedId(email.id);
    markAsRead(email.id);
  }


  // EMAIL READING SCREEN

  if (selected) {
    return (
      <ScreenContainer>
        <ScrollView
          style={styles.screen}
          contentContainerStyle={styles.content}
        >
          <Pressable onPress={closeEmail}>
            <Text style={styles.back}>
              {openedFromSearch ? "Back to search" : "Back to inbox"}
            </Text>
          </Pressable>

          <Text style={styles.detailTitle}>
            {selected.subject}
          </Text>

          <PriorityCard priority={selected.priority}>
            <View style={styles.emailTop}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {selected.initials}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.sender}>
                  {selected.sender}
                </Text>

                <Text style={styles.time}>
                  {selected.senderEmail}
                </Text>

                <Text style={styles.time}>
                  {selected.time}
                </Text>
              </View>

              <Text
                style={{
                  color: priorityColor(selected.priority),
                  fontWeight: "600",
                }}
              >
                {selected.priority}
              </Text>
            </View>
          </PriorityCard>

          <View style={styles.panel}>
            <Text style={styles.kicker}>
              ✦ AI SUMMARY · DEMO
            </Text>

            <Text style={styles.body}>
              {selected.summary}
            </Text>

            <View style={styles.divider} />

            <Text style={styles.label}>
              RECOMMENDED ACTION
            </Text>

            <Text style={styles.body}>
              {selected.action}
            </Text>
          </View>

          <View style={styles.panel}>
            <Text style={styles.label}>
              ORIGINAL EMAIL · SAMPLE
            </Text>

            <Text style={styles.message}>
              {selected.body}
            </Text>
          </View>

          {selected.needsReply && (
            <View style={styles.panel}>
              <Text style={styles.kicker}>
                ✦ SUGGESTED REPLY · DEMO
              </Text>

              <TextInput
                multiline
                value={getDraft(selected.id)}
                onChangeText={(text) => updateDraft(selected.id, text)}
                style={styles.draft}
                placeholderTextColor={colors.muted}
              />

              <Text style={styles.time}>
                Editable draft only. No email will be sent.
              </Text>

              <Pressable
                style={[
                  styles.primaryButton,
                  selected.isCompleted &&
                    styles.completedButton,
                ]}
                onPress={() => toggleAction(selected.id)}
              >
                <Text
                  style={[
                    styles.primaryButtonText,
                    selected.isCompleted && {
                      color: colors.success,
                    },
                  ]}
                >
                  {selected.isCompleted
                    ? "↶ Undo completion"
                    : "Mark action complete"}
                </Text>
              </Pressable>

              {selected.isCompleted && (
                <Text style={styles.completedNotice}>
                  ✓ This action has been completed.
                </Text>
              )}
            </View>
          )}

          <Pressable
            style={styles.secondaryButton}
            onPress={() => {
              markAsUnread(selected.id);
              closeEmail();
            }}
          >
            <Text style={styles.back}>
              Mark as unread
            </Text>
          </Pressable>
        </ScrollView>
      </ScreenContainer>
    );
  }

  // MAIN INBOX SCREEN

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>
              PRIORI · INTELLIGENT INBOX
            </Text>

            <Text style={styles.title}>
              Your inbox.
            </Text>

            <Text style={styles.subtitle}>
              A clearer view of what matters.
            </Text>
          </View>

          <View style={styles.mark}>
            <Text style={styles.markText}>P</Text>
          </View>
        </View>

        {/* INBOX OVERVIEW */}

        <View style={styles.panel}>
          <Text style={styles.label}>
            YOUR OVERVIEW
          </Text>

          <View style={styles.stats}>
            <View>
              <Text style={styles.number}>
                {unreadCount}
              </Text>

              <Text style={styles.statLabel}>
                Unread
              </Text>
            </View>

            <View>
              <Text
                style={[
                  styles.number,
                  { color: colors.accent },
                ]}
              >
                {actionCount}
              </Text>

              <Text style={styles.statLabel}>
                Actions
              </Text>
            </View>

            <View>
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
          </View>
        </View>

        {/* PRIORITY FILTERS */}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Priority inbox
          </Text>

          <Text style={styles.label}>
            {visibleEmails.length} MESSAGES
          </Text>
        </View>

        <View style={styles.filters}>
          {filters.map((item) => (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[
                styles.filter,
                filter === item &&
                  styles.activeFilter,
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

        {/* RADIAL GRADIENT EMAIL CARDS */}

        {visibleEmails.map((email) => {
          const isUnread = !email.isRead;
          const isCompleted = email.isCompleted;

          return (
            <Pressable
              key={email.id}
              accessibilityRole="button"
              accessibilityLabel={`${email.sender}, ${email.subject}, ${email.priority}`}
              onPress={() => openEmail(email)}
              style={({ pressed }) => [
                styles.emailButton,
                pressed && { opacity: 0.75 },
              ]}
            >
              <PriorityCard priority={email.priority}>
                <View style={styles.emailTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {email.initials}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.sender,
                        isUnread && styles.unreadSender,
                      ]}
                    >
                      {email.sender}
                    </Text>

                    <Text style={styles.time}>
                      {email.time}
                    </Text>
                  </View>

                  {isUnread && (
                    <View style={styles.unreadDot} />
                  )}

                  <Text
                    style={[
                      styles.priority,
                      {
                        color: priorityColor(
                          email.priority
                        ),
                      },
                    ]}
                  >
                    ● {email.priority}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.subject,
                    isUnread && styles.unreadSubject,
                  ]}
                >
                  {email.subject}
                </Text>

                <Text
                  style={styles.preview}
                  numberOfLines={2}
                >
                  {email.preview}
                </Text>

                {email.needsReply && (
                  <Text
                    style={[
                      styles.reply,
                      isCompleted && {
                        color: colors.success,
                      },
                    ]}
                  >
                    {isCompleted
                      ? "✓ ACTION COMPLETED"
                      : "RESPONSE NEEDED"}
                  </Text>
                )}
              </PriorityCard>
            </Pressable>
          );
        })}

        {visibleEmails.length === 0 && (
          <Text style={styles.footer}>
            No messages in this category.
          </Text>
        )}

        <Text style={styles.footer}>
          Fictional sample messages · No account connected
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

// STYLING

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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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

  mark: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    alignItems: "center",
    justifyContent: "center",
  },

  markText: {
    color: colors.accent,
    fontSize: 22,
    fontWeight: "700",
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
    justifyContent: "space-between",
    marginTop: 14,
  },

  number: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "600",
  },

  statLabel: {
    color: "#C4B9D6",
    fontSize: 13,
    marginTop: 5,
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
    marginBottom: 14,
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

  emailButton: {
    width: "100%",
    alignItems: "stretch",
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
    fontWeight: "600",
    textAlign: "left",
  },

  unreadSender: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  time: {
    color: "#A99CBE",
    fontSize: 12,
    marginTop: 4,
    textAlign: "left",
  },

  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
    marginRight: 10,
  },

  priority: {
    fontSize: 12,
    fontWeight: "600",
  },

  subject: {
    color: "#F5F0FF",
    fontSize: 17,
    fontWeight: "500",
    marginBottom: 7,
    textAlign: "left",
    alignSelf: "stretch",
    width: "100%",
  },

  unreadSubject: {
    fontWeight: "600",
  },

  preview: {
    color: "#C4B9D6",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "left",
    alignSelf: "stretch",
    width: "100%",
  },

  reply: {
    color: "#D4BCFF",
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "700",
    marginTop: 13,
    textAlign: "left",
    alignSelf: "stretch",
    width: "100%",
  },

  footer: {
    color: "#C4B9D6",
    textAlign: "center",
    fontSize: 11,
    marginTop: 24,
  },

  back: {
    color: "#D4BCFF",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 12,
  },

  detailTitle: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 24,
  },

  body: {
    color: "#F5F0FF",
    fontSize: 15,
    lineHeight: 24,
  },

  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
    marginVertical: 20,
  },

  message: {
    color: "#F5F0FF",
    fontSize: 16,
    lineHeight: 26,
    marginTop: 8,
  },

  draft: {
    color: "#FFFFFF",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 10,
    padding: 15,
    minHeight: 150,
    fontSize: 15,
    lineHeight: 23,
    textAlignVertical: "top",
  },

  primaryButton: {
    backgroundColor: colors.accent,
    padding: 14,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 18,
  },

  primaryButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: "700",
  },

  completedButton: {
    backgroundColor: "rgba(117,213,172,0.10)",
    borderWidth: 1,
    borderColor: colors.success,
  },

  completedNotice: {
    color: colors.success,
    fontSize: 12,
    textAlign: "center",
    marginTop: 12,
  },

  secondaryButton: {
    padding: 12,
    alignItems: "center",
  },
});


