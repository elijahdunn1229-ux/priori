import InboxEmailCard from "../../components/InboxEmailCard";
import DensitySelector from "../../components/DensitySelector";


import { useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import PriorityCard from "../../components/PriorityCard";
import ScreenContainer from "../../components/ScreenContainer";
import { colors, layout } from "../../constants/theme";
import { priorityColor, type Email } from "../../data/sampleEmails";
import { useEmails } from "../../context/EmailContext";


type Filter = "All" | "Urgent" | "Important" | "Low";

export default function InboxScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const isDesktop =
    hasMounted && width >= layout.desktopBreakpoint;

  const [collapsed, setCollapsed] = useState<
    Record<string, boolean>
  >({});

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
    desktopDensity,
    mobileDensity,
    setDesktopDensity,
    setMobileDensity,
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

  const reader = selected ? (
      
        <ScrollView key={selected.id}
          style={styles.screen}
          contentContainerStyle={isDesktop ? desktopStyles.readerContent : styles.content}
        >
          <Pressable onPress={closeEmail}>
            <Text style={styles.back}>
              {openedFromSearch ? "Back to search" : isDesktop ? "Close conversation" : "Back to inbox"}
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
      
    ) : null;
  // MAIN INBOX SCREEN

  const density = isDesktop
    ? desktopDensity
    : mobileDensity;

  const changeDensity = isDesktop
    ? setDesktopDensity
    : setMobileDensity;

  const inboxList = (
    
      <ScrollView
        style={styles.screen}
        contentContainerStyle={isDesktop ? desktopStyles.listContent : styles.content}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>
              PRIORI · INTELLIGENT INBOX
            </Text>

            <Text style={[styles.title, isDesktop && desktopStyles.listTitle]}>
              Your inbox.
            </Text>

            <Text style={styles.subtitle}>
              A clearer view of what matters.
            </Text>
          </View>

          <View style={[styles.mark, isDesktop && { display: "none" }]}>
            <Text style={styles.markText}>P</Text>
          </View>
        </View>

        {/* INBOX OVERVIEW */}

        <View style={[styles.panel, isDesktop && desktopStyles.compactPanel]}>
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
          <Text style={[styles.sectionTitle, isDesktop && { fontSize: 16 }]}>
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

                <DensitySelector
          value={density}
          onChange={changeDensity}
          label="Display density"
        />

        {isDesktop ? (
          (["Urgent", "Important", "Low"] as const).map((group) => {
            const groupEmails = visibleEmails.filter(
              (email) => email.priority === group
            );

            if (groupEmails.length === 0) return null;

            const accent = priorityColor(group);

            return (
              <View key={group} style={desktopStyles.group}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{
                    expanded: !collapsed[group],
                  }}
                  onPress={() =>
                    setCollapsed((previous) => ({
                      ...previous,
                      [group]: !previous[group],
                    }))
                  }
                  style={desktopStyles.groupHeader}
                >
                  <Text style={[
                    desktopStyles.groupTitle,
                    { color: accent },
                  ]}>
                    {group.toUpperCase()} ({groupEmails.length})
                  </Text>

                  <Text style={{ color: accent }}>
                    {collapsed[group] ? "+" : "-"}
                  </Text>
                </Pressable>

                {!collapsed[group] &&
                  groupEmails.map((email) => (
                    <InboxEmailCard
                      key={email.id}
                      email={email}
                      density={density}
                      selected={selectedId === email.id}
                      onPress={() => openEmail(email)}
                    />
                  ))}
              </View>
            );
          })
        ) : (
          visibleEmails.map((email) => (
            <InboxEmailCard
              key={email.id}
              email={email}
              density={density}
              selected={selectedId === email.id}
              onPress={() => openEmail(email)}
            />
          ))
        )}

        {visibleEmails.length === 0 && (
          <Text style={styles.footer}>
            No messages in this category.
          </Text>
        )}

        <Text style={styles.footer}>
          Fictional sample messages · No account connected
        </Text>
      </ScrollView>
    
  );
  return (
    <ScreenContainer>
      {isDesktop ? (
        <View style={desktopStyles.workspace}>
          <View style={desktopStyles.inboxColumn}>
            {inboxList}
          </View>

          <View style={desktopStyles.readingColumn}>
            {selected ? reader : (
              <View style={desktopStyles.emptyReader}>
                <View style={desktopStyles.emptyIcon}>
                  <Text style={desktopStyles.emptyIconText}>
                    {"\u2709"}
                  </Text>
                </View>

                <Text style={desktopStyles.emptyTitle}>
                  Your conversations.
                </Text>

                <Text style={desktopStyles.emptySubtitle}>
                  Select an email to view its summary,
                  original message, and next steps.
                </Text>

                <Text style={desktopStyles.emptyBrand}>
                  PRIORI / NEBULA WORKSPACE
                </Text>
              </View>
            )}
          </View>
        </View>
      ) : (
        selected ? reader : inboxList
      )}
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



const desktopStyles = StyleSheet.create({
  workspace: {
    flex: 1,
    flexDirection: "row",
    minHeight: 0,
    overflow: "hidden",
  },
  inboxColumn: {
    width: layout.inboxWidth,
    flexShrink: 0,
    minHeight: 0,
    backgroundColor: "rgba(9,6,17,0.48)",
    borderRightWidth: 1,
    borderRightColor: colors.glassBorder,
  },
  readingColumn: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    backgroundColor: "rgba(9,6,17,0.20)",
  },
  listContent: {
    width: "100%",
    padding: 16,
    paddingTop: 30,
    paddingBottom: 30,
  },
  readerContent: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    padding: 28,
    paddingTop: 36,
    paddingBottom: 40,
  },
  listTitle: {
    fontSize: 28,
  },
  compactPanel: {
    padding: 14,
    marginBottom: 18,
  },
  group: {
    marginBottom: 12,
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  emailButton: {
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 13,
    padding: 2,
    marginBottom: 4,
  },
  selectedEmail: {
    borderColor: colors.accent,
    backgroundColor: "rgba(180,154,255,0.08)",
  },
  cardContent: {
    width: "100%",
    flexDirection: "column",
    alignItems: "stretch",
    alignSelf: "stretch",
    gap: 6,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  sender: {
    flex: 1,
    color: colors.text,
    fontSize: 13,
    fontWeight: "500",
    textAlign: "left",
  },
  time: {
    color: colors.muted,
    fontSize: 10,
  },
  subject: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "500",
    textAlign: "left",
  },
  preview: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: "left",
  },
  status: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "left",
    marginTop: 3,
  },
  emptyReader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  emptyIconText: {
    color: colors.accent,
    fontSize: 36,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 23,
    textAlign: "center",
    maxWidth: 320,
    marginTop: 12,
  },
  emptyBrand: {
    color: colors.subtle,
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 32,
    textAlign: "center",
  },
});


