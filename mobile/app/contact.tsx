import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../src/theme';

const CONTACT_INFO = {
  email: 'concierge@velvetnoir.club',
  phone: '+33 1 82 88 14 02',
};

export default function ContactScreen() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!subject.trim() || !message.trim()) {
      Alert.alert('Required', 'Please fill in subject and message.');
      return;
    }

    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSending(false);
    setSent(true);
    Alert.alert('Message Sent', "We'll reply within 24 hours.");
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.successContainer}>
          <Ionicons name="checkmark-circle" size={72} color={theme.primary} />
          <Text style={styles.successTitle}>Message received</Text>
          <Text style={styles.successSubtitle}>
            Our concierge team will respond within 24 hours.
          </Text>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={() => {
              setSent(false);
              setSubject('');
              setMessage('');
            }}
          >
            <Text style={styles.resetButtonText}>Send another message</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerSection}>
          <View style={styles.labelBadge}>
            <Text style={styles.labelText}>Reach the team</Text>
          </View>
          <Text style={styles.title}>
            Talk to{' '}
            <Text style={styles.titleAccent}>the concierge</Text>.
          </Text>
          <Text style={styles.description}>
            Press, partnerships, private events, or a question — leave a note and
            we'll come back within 24 hours.
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Subject</Text>
            <TextInput
              style={styles.input}
              value={subject}
              onChangeText={setSubject}
              placeholder="What's this about?"
              placeholderTextColor={theme.textMuted}
              maxLength={255}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Message</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={message}
              onChangeText={setMessage}
              placeholder="Tell us what you need..."
              placeholderTextColor={theme.textMuted}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              maxLength={2000}
            />
          </View>

          <TouchableOpacity
            style={[styles.submitButton, sending && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={sending}
          >
            <Ionicons
              name="send"
              size={18}
              color={theme.background}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.submitText}>
              {sending ? 'Sending...' : 'Send message'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <Ionicons name="mail-outline" size={20} color={theme.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email</Text>
              <Text style={styles.infoValue}>{CONTACT_INFO.email}</Text>
            </View>
          </View>
          <View style={styles.infoCard}>
            <Ionicons name="call-outline" size={20} color={theme.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{CONTACT_INFO.phone}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 24,
  },
  headerSection: {
    gap: 8,
  },
  labelBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  labelText: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    color: theme.text,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 40,
  },
  titleAccent: {
    color: theme.primary,
  },
  description: {
    color: theme.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  form: {
    gap: 16,
    padding: 20,
    borderRadius: 20,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.text,
    fontSize: 15,
  },
  textArea: {
    minHeight: 120,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.primary,
    paddingVertical: 14,
    borderRadius: 12,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: '700',
  },
  infoSection: {
    gap: 12,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 14,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  infoContent: {
    gap: 2,
  },
  infoLabel: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoValue: {
    color: theme.text,
    fontSize: 15,
    fontWeight: '500',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  successTitle: {
    color: theme.text,
    fontSize: 24,
    fontWeight: '700',
  },
  successSubtitle: {
    color: theme.textMuted,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 21,
  },
  resetButton: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  resetButtonText: {
    color: theme.text,
    fontSize: 15,
    fontWeight: '600',
  },
});
