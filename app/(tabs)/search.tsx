import { useState } from "react";
import { useRouter } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import ScreenContainer from "../../components/ScreenContainer";
import PriorityCard from "../../components/PriorityCard";
import { useEmails } from "../../context/EmailContext";
import { colors } from "../../constants/theme";
import {
  priorityColor,
  type Email,
} from "../../data/sampleEmails";

type PriorityFilter = "All" | "Urgent" | "Important" | "Low";
type ReadFilter = "Any" | "Unread" | "Read";
type ActionFilter = "Any" | "Pending" | "Completed" | "No action";
type SortMode = "Priority" | "Newest";

const priorityRank = {
  Urgent: 0,
  Important: 1,
  Low: 2,
};

export default function SearchScreen() {
  const router = useRouter();
  const {
    emails,
    searchEmails,
    toggleRead,
    toggleAction,
  } = useEmails();

  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState<PriorityFilter>("All");
  const [readStatus, setReadStatus] = useState<ReadFilter>("Any");
  const [actionStatus, setActionStatus] = useState<ActionFilter>("Any");
  const [sortMode, setSortMode] = useState<SortMode>("Priority");
  const [showFilters, setShowFilters] = useState(false);

  const priorityFilters: PriorityFilter[] = [
    "All", "Urgent", "Important", "Low",
  ];

  const readFilters: ReadFilter[] = [
    "Any", "Unread", "Read",
  ];

  const actionFilters: ActionFilter[] = [
    "Any", "Pending", "Completed", "No action",
  ];

  const sortOptions: SortMode[] = [
    "Priority", "Newest",
  ];

  const source = query.trim()
    ? searchEmails(query)
    : emails;

  const results = source
    .filter((email) => {
      if (
        priority !== "All" &&
        email.priority !== priority
      ) return false;

      if (
        readStatus === "Unread" &&
        email.isRead
      ) return false;

      if (
        readStatus === "Read" &&
        !email.isRead
      ) return false;

      if (
        actionStatus === "Pending" &&
        (!email.needsReply || email.isCompleted)
      ) return false;

      if (
        actionStatus === "Completed" &&
        (!email.needsReply || !email.isCompleted)
      ) return false;

      if (
        actionStatus === "No action" &&
        email.needsReply
      ) return false;

      return true;
    })
    .sort((a, b) => {
      if (sortMode === "Priority") {
        return (
          priorityRank[a.priority] -
          priorityRank[b.priority] ||
          b.receivedAt.localeCompare(a.receivedAt)
        );
      }

      return b.receivedAt.localeCompare(a.receivedAt);
    });

  const activeFilterCount =
    Number(priority !== "All") +
    Number(readStatus !== "Any") +
    Number(actionStatus !== "Any");

  function clearFilters() {
    setPriority("All");
    setReadStatus("Any");
    setActionStatus("Any");
    setSortMode("Priority");
  }

  function renderEmail(email: Email) {
    const accent = priorityColor(email.priority);

    return (
      <PriorityCard
        key={email.id}
        priority={email.priority}
      >
        <View style={styles.cardContent}>

          <View style={styles.senderRow}>
            <View
              style={[
                styles.avatar,
                { borderColor: accent },
              ]}
            >
              <Text
                style={[
                  styles.initials,
                  { color: accent },
                ]}
              >
                {email.initials}
              </Text>
            </View>

            <View style={styles.senderInfo}>
              <View style={styles.nameRow}>
                {!email.isRead && (
                  <View style={styles.unreadDot} />
                )}

                <Text style={[
                  styles.sender,
                  !email.isRead && styles.unreadSender,
                ]}>
                  {email.sender}
                </Text>
              </View>

              <Text style={styles.senderEmail}>
                {email.senderEmail}
              </Text>
            </View>

            <View style={styles.metadata}>
              <Text style={styles.time}>
                {email.time}
              </Text>

              <Text style={[
                styles.priority,
                { color: accent },
              ]}>
                {email.priority.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={styles.subject}>
            {email.subject}
          </Text>

          <Text style={styles.preview}>
            {email.preview}
          </Text>

          <View style={styles.summaryPanel}>
            <Text style={styles.summaryLabel}>
              SUMMARY
            </Text>

            <Text style={styles.summary}>
              {email.summary}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.readStatus}>
              {email.isRead ? "Read" : "Unread"}
            </Text>

            <Text style={[
              styles.actionStatus,
              email.isCompleted && {
                color: colors.success,
              },
            ]}>
              {email.isCompleted
                ? "Completed"
                : email.needsReply
                  ? "Needs attention"
                  : "No response needed"}
            </Text>
          </View>

          <View style={styles.divider} />

          <Pressable
            accessibilityRole="button"
            style={[
              styles.cardButton,
              styles.actionButton,
              { marginBottom: 10 },
            ]}
            onPress={() =>
              router.navigate({
                pathname: "/",
                params: {
                  emailId: email.id,
                  source: "search",
                  requestId: Date.now().toString(),
                },
              })
            }
          >
            <Text style={styles.actionButtonText}>
              Open conversation {"\u2197"}
            </Text>
          </Pressable>

          <View style={styles.buttonRow}>
            <Pressable
              style={styles.cardButton}
              onPress={() => toggleRead(email.id)}
            >
              <Text style={styles.buttonText}>
                {email.isRead
                  ? "Mark unread"
                  : "Mark read"}
              </Text>
            </Pressable>

            {email.needsReply && (
              <Pressable
                style={[
                  styles.cardButton,
                  styles.actionButton,
                ]}
                onPress={() => toggleAction(email.id)}
              >
                <Text style={styles.actionButtonText}>
                  {email.isCompleted
                    ? "Reopen action"
                    : "Complete action"}
                </Text>
              </Pressable>
            )}
          </View>

        </View>
      </PriorityCard>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.kicker}>
            PRIORI / INTELLIGENT SEARCH
          </Text>

          <Text style={styles.title}>
            Find what matters.
          </Text>

          <Text style={styles.subtitle}>
            Search conversations, people, and information.
          </Text>
        </View>

        <View style={styles.searchPanel}>
          <View style={styles.inputRow}>
            <Text style={styles.searchIcon}>
              {"\u2315"}
            </Text>

            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="People, subjects, keywords..."
              placeholderTextColor={colors.subtle}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabel="Search emails"
            />

            {!!query && (
              <Pressable
                onPress={() => setQuery("")}
                style={styles.clearButton}
                accessibilityLabel="Clear search"
              >
                <Text style={styles.clearText}>
                  {"\u00D7"}
                </Text>
              </Pressable>
            )}
          </View>

          <View style={styles.quickSearchRow}>
            <Text style={styles.quickLabel}>
              TRY
            </Text>

            {["proposal", "Maya", "Thursday"].map((term) => (
              <Pressable
                key={term}
                style={styles.quickChip}
                onPress={() => setQuery(term)}
              >
                <Text style={styles.quickText}>
                  {term}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.filterRow}>
          {priorityFilters.map((item) => (
            <Pressable
              key={item}
              onPress={() => setPriority(item)}
              style={[
                styles.filterChip,
                priority === item && styles.activeChip,
              ]}
            >
              <Text style={[
                styles.filterText,
                priority === item && styles.activeText,
              ]}>
                {item}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={styles.filterToggle}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Text style={styles.filterToggleText}>
            {showFilters
              ? "Hide advanced filters"
              : "Advanced filters"}
            {activeFilterCount > 0
              ? ` (${activeFilterCount})`
              : ""}
          </Text>

          <Text style={styles.filterToggleText}>
            {showFilters ? "-" : "+"}
          </Text>
        </Pressable>

        {showFilters && (
          <View style={styles.advancedPanel}>
            <Text style={styles.filterLabel}>
              READ STATUS
            </Text>

            <View style={styles.filterRow}>
              {readFilters.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setReadStatus(item)}
                  style={[
                    styles.filterChip,
                    readStatus === item && styles.activeChip,
                  ]}
                >
                  <Text style={[
                    styles.filterText,
                    readStatus === item && styles.activeText,
                  ]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.filterLabel}>
              ACTION STATUS
            </Text>

            <View style={styles.filterRow}>
              {actionFilters.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setActionStatus(item)}
                  style={[
                    styles.filterChip,
                    actionStatus === item && styles.activeChip,
                  ]}
                >
                  <Text style={[
                    styles.filterText,
                    actionStatus === item && styles.activeText,
                  ]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.filterLabel}>
              SORT BY
            </Text>

            <View style={styles.filterRow}>
              {sortOptions.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setSortMode(item)}
                  style={[
                    styles.filterChip,
                    sortMode === item && styles.activeChip,
                  ]}
                >
                  <Text style={[
                    styles.filterText,
                    sortMode === item && styles.activeText,
                  ]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable onPress={clearFilters}>
              <Text style={styles.resetText}>
                Reset filters
              </Text>
            </Pressable>
          </View>
        )}

        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>
            {query.trim()
              ? "Search results"
              : "Browse conversations"}
          </Text>

          <Text style={styles.resultCount}>
            {results.length} of {emails.length}
          </Text>
        </View>

        {results.length === 0 ? (
          <View style={styles.emptyPanel}>
            <Text style={styles.emptyIcon}>
              {"\u2315"}
            </Text>

            <Text style={styles.emptyTitle}>
              No matching conversations
            </Text>

            <Text style={styles.emptyText}>
              Try another keyword or adjust your filters.
            </Text>

            <Pressable
              style={styles.cardButton}
              onPress={() => {
                setQuery("");
                clearFilters();
              }}
            >
              <Text style={styles.buttonText}>
                Clear search and filters
              </Text>
            </Pressable>
          </View>
        ) : (
          results.map(renderEmail)
        )}

        <Text style={styles.footer}>
          PRIORI / Local demo workspace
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
    marginBottom: 28,
  },
  kicker: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "600",
    letterSpacing: -1,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 8,
  },
  searchPanel: {
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 54,
  },
  searchIcon: {
    color: colors.accent,
    fontSize: 28,
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    paddingVertical: 14,
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    color: colors.muted,
    fontSize: 24,
  },
  quickSearchRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  quickLabel: {
    color: colors.subtle,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "700",
    marginRight: 4,
  },
  quickChip: {
    backgroundColor: colors.accentDim,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  quickText: {
    color: colors.accent,
    fontSize: 12,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  activeChip: {
    backgroundColor: colors.accentDim,
    borderColor: colors.accent,
  },
  filterText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600",
  },
  activeText: {
    color: colors.text,
  },
  filterToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    marginBottom: 10,
  },
  filterToggleText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "600",
  },
  advancedPanel: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 14,
    padding: 18,
    marginBottom: 20,
  },
  filterLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  resetText: {
    color: colors.accent,
    fontSize: 13,
    marginTop: 4,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    marginBottom: 18,
  },
  resultsTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "600",
  },
  resultCount: {
    color: colors.muted,
    fontSize: 12,
  },
  cardContent: {
    width: "100%",
    flexDirection: "column",
    alignItems: "stretch",
    alignSelf: "stretch",
  },
  senderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  initials: {
    fontSize: 13,
    fontWeight: "700",
  },
  senderInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  sender: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "500",
  },
  unreadSender: {
    fontWeight: "700",
  },
  senderEmail: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  metadata: {
    alignItems: "flex-end",
    marginLeft: 10,
  },
  time: {
    color: colors.muted,
    fontSize: 11,
    marginBottom: 5,
  },
  priority: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  subject: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "600",
    textAlign: "left",
    marginBottom: 7,
  },
  preview: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "left",
  },
  summaryPanel: {
    backgroundColor: "rgba(9, 6, 17, 0.45)",
    borderRadius: 9,
    padding: 12,
    marginTop: 14,
  },
  summaryLabel: {
    color: colors.accent,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "700",
    textAlign: "left",
    marginBottom: 6,
  },
  summary: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "left",
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    flexWrap: "wrap",
    gap: 8,
  },
  readStatus: {
    color: colors.muted,
    fontSize: 11,
  },
  actionStatus: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: colors.glassBorder,
    marginVertical: 14,
  },
  buttonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  cardButton: {
    flexGrow: 1,
    backgroundColor: colors.glass,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: 9,
    padding: 12,
    alignItems: "center",
  },
  buttonText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  actionButton: {
    backgroundColor: colors.accentDim,
    borderColor: colors.accent,
  },
  actionButtonText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: "600",
  },
  emptyPanel: {
    backgroundColor: colors.glass,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    padding: 30,
    alignItems: "center",
    gap: 12,
  },
  emptyIcon: {
    color: colors.accent,
    fontSize: 42,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    textAlign: "center",
    marginBottom: 8,
  },
  footer: {
    color: colors.subtle,
    fontSize: 11,
    textAlign: "center",
    marginTop: 24,
  },
});

