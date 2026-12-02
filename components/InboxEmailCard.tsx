import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  colors,
  densitySizes,
  type InboxDensity,
} from "../constants/theme";

import {
  priorityColor,
  type Email,
} from "../data/sampleEmails";

import PriorityCard from "./PriorityCard";

type Props = {
  email: Email;
  density: InboxDensity;
  selected?: boolean;
  onPress: () => void;
};

export default function InboxEmailCard({
  email,
  density,
  selected = false,
  onPress,
}: Props) {
  const size = densitySizes[density];

  const compact = density === "compact";
  const expanded = density === "expanded";

  const accent = priorityColor(email.priority);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${email.sender}, ${email.subject}, ${email.priority}, ${email.isRead ? "read" : "unread"}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.wrapper,
        selected && styles.selected,
        pressed && { opacity: 0.8 },
      ]}
    >
      <PriorityCard
        priority={email.priority}
        contentPadding={size.padding}
      >
        <View style={[
          styles.content,
          { gap: size.gap },
        ]}>
          <View style={styles.top}>
            {!compact && (
              <View style={[
                styles.avatar,
                {
                  width: size.avatarSize,
                  height: size.avatarSize,
                },
              ]}>
                <Text style={styles.initials}>
                  {email.initials}
                </Text>
              </View>
            )}

            {!email.isRead && (
              <View style={styles.unreadDot} />
            )}

            <Text
              numberOfLines={1}
              style={[
                styles.sender,
                { fontSize: size.fontSize },
                !email.isRead && styles.unread,
              ]}
            >
              {email.sender}
            </Text>

            <Text style={styles.time}>
              {email.time}
            </Text>
          </View>

          <Text
            numberOfLines={expanded ? 3 : 2}
            style={[
              styles.subject,
              {
                fontSize: size.fontSize +
                  (compact ? 0 : 1),
              },
              !email.isRead && styles.unread,
            ]}
          >
            {email.subject}
          </Text>

          {!compact && (
            <Text
              numberOfLines={expanded ? 4 : 2}
              style={[
                styles.preview,
                { fontSize: size.fontSize - 1 },
              ]}
            >
              {email.preview}
            </Text>
          )}

          {expanded && (
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>
                AI SUMMARY / DEMO
              </Text>

              <Text style={styles.summaryText}>
                {email.summary}
              </Text>
            </View>
          )}

          <View style={styles.statusRow}>
            <Text style={[
              styles.status,
              { color: accent },
            ]}>
              {email.priority}
            </Text>

            <Text style={styles.readStatus}>
              {email.isRead ? "Read" : "Unread"}
            </Text>

            {email.needsReply && (
              <Text style={[
                styles.status,
                {
                  color: email.isCompleted
                    ? colors.success
                    : accent,
                },
              ]}>
                {email.isCompleted
                  ? "Completed"
                  : "Needs attention"}
              </Text>
            )}
          </View>
        </View>
      </PriorityCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 13,
    marginBottom: 3,
  },
  selected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(180,154,255,0.08)",
  },
  content: {
    width: "100%",
    flexDirection: "column",
    alignItems: "stretch",
    alignSelf: "stretch",
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  avatar: {
    backgroundColor: colors.accentDim,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: "700",
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  sender: {
    flex: 1,
    color: colors.text,
    fontWeight: "500",
    textAlign: "left",
  },
  unread: {
    fontWeight: "700",
  },
  time: {
    color: colors.muted,
    fontSize: 10,
  },
  subject: {
    color: colors.text,
    fontWeight: "500",
    textAlign: "left",
  },
  preview: {
    color: colors.muted,
    lineHeight: 19,
    textAlign: "left",
  },
  summary: {
    backgroundColor: "rgba(9,6,17,0.65)",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  summaryLabel: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 6,
  },
  summaryText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  status: {
    fontSize: 10,
    fontWeight: "600",
  },
  readStatus: {
    color: colors.muted,
    fontSize: 10,
  },
});
