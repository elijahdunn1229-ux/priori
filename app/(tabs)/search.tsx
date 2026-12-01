import ScreenContainer from "../../components/ScreenContainer";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { sampleEmails } from "../../data/sampleEmails";
import { colors } from "../../constants/theme";

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return sampleEmails.filter((email) =>
      `${email.sender} ${email.subject} ${email.preview}`.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <ScreenContainer><ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>FIND A CONVERSATION</Text>
      <Text style={styles.title}>Search</Text>
      <Text style={styles.subtitle}>Search the sample inbox.</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="People, subjects, keywords"
        placeholderTextColor={colors.subtle}
        style={styles.input}
        autoCapitalize="none"
        clearButtonMode="while-editing"
      />
      {!query.trim() ? <Text style={styles.hint}>Try “proposal”, “Maya”, or “Thursday”.</Text> :
        results.length === 0 ? <Text style={styles.hint}>No matching sample emails.</Text> :
        results.map((email) => (
          <View key={email.id} style={styles.result}>
            <Text style={styles.sender}>{email.sender}</Text>
            <Text style={styles.subject}>{email.subject}</Text>
            <Text style={styles.preview}>{email.preview}</Text>
          </View>
        ))}
    </ScrollView></ScreenContainer>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "transparent" },
  content: { padding: 22, paddingTop: 62 },
  kicker: { color: colors.accent, fontSize: 9, letterSpacing: 1.5, fontWeight: "700" },
  title: { color: colors.text, fontSize: 29, fontWeight: "600", letterSpacing: -0.8, marginTop: 12 },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 7, marginBottom: 22 },
  input: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, color: colors.text, borderRadius: 12, paddingHorizontal: 15, paddingVertical: 14, fontSize: 13 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 22 },
  result: { backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder, borderRadius: 12, padding: 15, marginTop: 10 },
  sender: { color: colors.accent, fontSize: 11, fontWeight: "600" },
  subject: { color: colors.text, fontSize: 14, fontWeight: "600", marginTop: 6 },
  preview: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6 },
});

