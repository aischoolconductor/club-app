import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  StyleSheet,
  Platform,
} from "react-native";
import { Link, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../src/theme";
import { trpc } from "../src/api/trpc";
import { useAuth } from "../src/hooks/useAuth";

const MENU_LINKS = [
  { label: "Blog", icon: "newspaper-outline" as const, href: "/blog" },
  { label: "Menu", icon: "restaurant-outline" as const, href: "/menu" },
  { label: "Contact", icon: "mail-outline" as const, href: "/contact" },
];

export default function ProfileScreen() {
  const { isAuthenticated } = useAuth();
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [proposalTitle, setProposalTitle] = useState("");
  const [proposalDesc, setProposalDesc] = useState("");
  const [proposalDate, setProposalDate] = useState("");
  const [proposalAttendees, setProposalAttendees] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleProposalSubmit = async () => {
    if (!proposalTitle.trim() || !proposalDesc.trim()) {
      Alert.alert("Required", "Please fill in title and description.");
      return;
    }

    setSubmitting(true);
    try {
      await trpc.proposals.submitProposal.mutate({
        title: proposalTitle.trim(),
        description: proposalDesc.trim(),
        proposedDate: proposalDate.trim() || undefined,
        expectedAttendees: proposalAttendees.trim()
          ? parseInt(proposalAttendees.trim(), 10)
          : undefined,
      });
      Alert.alert(
        "Submitted!",
        "Your event proposal has been submitted for review.",
      );
      setShowProposalModal(false);
      setProposalTitle("");
      setProposalDesc("");
      setProposalDate("");
      setProposalAttendees("");
    } catch (err: any) {
      Alert.alert("Error", err.message ?? "Failed to submit proposal.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.container} bounces={false}>
        {/* Avatar & Welcome */}
        <View style={styles.heroSection}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={40} color={theme.textMuted} />
          </View>
          <Text style={styles.title}>Welcome</Text>
          <Text style={styles.subtitle}>
            Sign in to access your profile, tickets, and more
          </Text>

          <TouchableOpacity style={styles.signInButton}>
            <Ionicons
              name="log-in-outline"
              size={20}
              color={theme.background}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.signInText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerButton}>
            <Ionicons
              name="key-outline"
              size={20}
              color={theme.primary}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.registerText}>Register with Invite Code</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Links */}
        <View style={styles.linksSection}>
          <Text style={styles.linksTitle}>Quick Links</Text>
          <View style={styles.linksGrid}>
            {MENU_LINKS.map((link) => (
              <Link key={link.href} href={link.href as any} asChild>
                <TouchableOpacity style={styles.linkCard}>
                  <Ionicons name={link.icon} size={24} color={theme.primary} />
                  <Text style={styles.linkLabel}>{link.label}</Text>
                </TouchableOpacity>
              </Link>
            ))}
          </View>
        </View>

        {/* Proposals */}
        <View style={styles.linksSection}>
          <Text style={styles.linksTitle}>Event Ideas</Text>
          <View style={styles.proposalsRow}>
            <TouchableOpacity
              style={styles.proposalCard}
              onPress={() => {
                if (!isAuthenticated) {
                  Alert.alert(
                    "Sign In Required",
                    "Please sign in to submit proposals.",
                  );
                  return;
                }
                setShowProposalModal(true);
              }}
            >
              <Ionicons name="bulb-outline" size={28} color={theme.accent} />
              <Text style={styles.proposalLabel}>Propose Your Event</Text>
              <Text style={styles.proposalHint}>Pitch an idea to the club</Text>
            </TouchableOpacity>

            <Link href="/proposals" asChild>
              <TouchableOpacity style={styles.proposalCard}>
                <Ionicons name="list-outline" size={28} color={theme.primary} />
                <Text style={styles.proposalLabel}>My Proposals</Text>
                <Text style={styles.proposalHint}>Track your submissions</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>

      {/* Proposal Modal */}
      <Modal
        visible={showProposalModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowProposalModal(false)}
      >
        <SafeAreaView style={styles.modalScreen} edges={["bottom"]}>
          <ScrollView
            contentContainerStyle={styles.modalContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Propose an Event</Text>
              <TouchableOpacity
                onPress={() => setShowProposalModal(false)}
                style={styles.modalClose}
              >
                <Ionicons name="close" size={24} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Pitch your idea to the club team. We'll review and get back to
              you.
            </Text>

            <View style={styles.formField}>
              <Text style={styles.formLabel}>Event Title *</Text>
              <TextInput
                style={styles.formInput}
                value={proposalTitle}
                onChangeText={setProposalTitle}
                placeholder="Give it a name..."
                placeholderTextColor={theme.textMuted}
                maxLength={255}
              />
            </View>

            <View style={styles.formField}>
              <Text style={styles.formLabel}>Description *</Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea]}
                value={proposalDesc}
                onChangeText={setProposalDesc}
                placeholder="Describe your event idea..."
                placeholderTextColor={theme.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formField, { flex: 1 }]}>
                <Text style={styles.formLabel}>Proposed Date</Text>
                <TextInput
                  style={styles.formInput}
                  value={proposalDate}
                  onChangeText={setProposalDate}
                  placeholder="2026-07-15"
                  placeholderTextColor={theme.textMuted}
                />
              </View>
              <View style={[styles.formField, { flex: 1 }]}>
                <Text style={styles.formLabel}>Guests</Text>
                <TextInput
                  style={styles.formInput}
                  value={proposalAttendees}
                  onChangeText={setProposalAttendees}
                  placeholder="~50"
                  placeholderTextColor={theme.textMuted}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitProposalButton,
                submitting && styles.submitProposalDisabled,
              ]}
              onPress={handleProposalSubmit}
              disabled={submitting}
            >
              <Ionicons
                name="send"
                size={18}
                color={theme.background}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.submitProposalText}>
                {submitting ? "Submitting..." : "Submit Proposal"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  container: {
    paddingBottom: 40,
  },
  heroSection: {
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    gap: 12,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: theme.border,
    marginBottom: 8,
  },
  title: {
    color: theme.text,
    fontSize: 22,
    fontWeight: "700",
  },
  subtitle: {
    color: theme.textMuted,
    fontSize: 15,
    textAlign: "center",
    lineHeight: 21,
  },
  signInButton: {
    marginTop: 20,
    flexDirection: "row",
    backgroundColor: theme.primary,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  signInText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: "700",
  },
  registerButton: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.primary,
    alignItems: "center",
  },
  registerText: {
    color: theme.primary,
    fontSize: 15,
    fontWeight: "600",
  },

  // Quick Links
  linksSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  linksTitle: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  linksGrid: {
    flexDirection: "row",
    gap: 10,
  },
  linkCard: {
    flex: 1,
    alignItems: "center",
    gap: 8,
    padding: 16,
    borderRadius: 14,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  linkLabel: {
    color: theme.text,
    fontSize: 13,
    fontWeight: "600",
  },

  // Proposals
  proposalsRow: {
    flexDirection: "row",
    gap: 10,
  },
  proposalCard: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    padding: 16,
    borderRadius: 14,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  proposalLabel: {
    color: theme.text,
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },
  proposalHint: {
    color: theme.textMuted,
    fontSize: 12,
    textAlign: "center",
  },

  // Modal
  modalScreen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  modalContent: {
    padding: 20,
    paddingBottom: 40,
    gap: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    color: theme.text,
    fontSize: 24,
    fontWeight: "700",
  },
  modalClose: {
    padding: 4,
  },
  modalSubtitle: {
    color: theme.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  formField: {
    gap: 6,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  formLabel: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  formInput: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.text,
    fontSize: 15,
  },
  formTextArea: {
    minHeight: 100,
  },
  submitProposalButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.accent,
    paddingVertical: 14,
    borderRadius: 12,
  },
  submitProposalDisabled: {
    opacity: 0.6,
  },
  submitProposalText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: "700",
  },
});
