import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-native-qrcode-svg';
import { theme } from '../../src/theme';
import { trpc } from '../../src/api/trpc';

interface TicketDetail {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventVenue: string | null;
  eventPosterGradient: string | null;
  status: string;
  qrCode: string;
  quantity?: number;
}

function parseGradient(gradient: string | null): [string, string] {
  if (!gradient) return [theme.surface, theme.background];
  const parts = gradient.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts[1]];
  if (parts.length === 1) return [parts[0], theme.background];
  return [theme.surface, theme.background];
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function StatusBadge({ status }: { status: string }) {
  const isActive = status === 'active' || status === 'confirmed';
  return (
    <View style={[styles.badge, isActive ? styles.badgeActive : styles.badgeInactive]}>
      <Text style={[styles.badgeText, isActive ? styles.badgeTextActive : styles.badgeTextInactive]}>
        {status}
      </Text>
    </View>
  );
}

export default function TicketDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refunding, setRefunding] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    trpc.tickets.getTicket
      .query({ ticketId: id })
      .then((data: any) => setTicket(data))
      .catch(() => setTicket(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleRefund = () => {
    if (!ticket) return;
    Alert.alert(
      'Request Refund',
      'Are you sure you want to request a refund for this ticket?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Request Refund',
          style: 'destructive',
          onPress: async () => {
            setRefunding(true);
            try {
              await trpc.tickets.requestRefund.mutate({ ticketId: ticket.id });
              Alert.alert('Refund Requested', 'Your refund request has been submitted.');
              router.back();
            } catch {
              Alert.alert('Error', 'Failed to request refund. Please try again.');
            } finally {
              setRefunding(false);
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.loadingHero} />
        <View style={styles.loadingBody}>
          <View style={styles.loadingQR} />
          <View style={styles.loadingLine} />
          <View style={[styles.loadingLine, { width: '60%' }]} />
        </View>
      </SafeAreaView>
    );
  }

  if (!ticket) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.errorState}>
          <Ionicons name="alert-circle-outline" size={48} color={theme.error} />
          <Text style={styles.errorText}>Ticket not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const [color1, color2] = parseGradient(ticket.eventPosterGradient);
  const isRefundable =
    (ticket.status === 'active' || ticket.status === 'confirmed') &&
    new Date(ticket.eventDate) > new Date();

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <ScrollView bounces={false}>
        <LinearGradient
          colors={[color1, color2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>{ticket.eventTitle}</Text>
            <StatusBadge status={ticket.status} />
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.qrSection}>
            <View style={styles.qrContainer}>
              <QRCode
                value={ticket.qrCode}
                size={200}
                backgroundColor="white"
                color={theme.background}
              />
            </View>
            <Text style={styles.qrLabel}>Scan at event entrance</Text>
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Date</Text>
              <Text style={styles.metaValue}>{formatDate(ticket.eventDate)}</Text>
            </View>
            {ticket.eventVenue ? (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Venue</Text>
                <Text style={styles.metaValue}>{ticket.eventVenue}</Text>
              </View>
            ) : null}
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Ticket ID</Text>
              <Text style={[styles.metaValue, styles.mono]} numberOfLines={1}>
                {ticket.id}
              </Text>
            </View>
            {ticket.quantity ? (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Quantity</Text>
                <Text style={styles.metaValue}>{ticket.quantity}</Text>
              </View>
            ) : null}
          </View>

          {isRefundable ? (
            <TouchableOpacity
              style={styles.refundButton}
              onPress={handleRefund}
              disabled={refunding}
            >
              <Ionicons name="refresh-outline" size={20} color={theme.error} style={{ marginRight: 8 }} />
              <Text style={styles.refundButtonText}>
                {refunding ? 'Requesting...' : 'Request Refund'}
              </Text>
            </TouchableOpacity>
          ) : null}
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
  loadingHero: {
    height: 200,
    backgroundColor: theme.surface,
  },
  loadingBody: {
    padding: 20,
    gap: 12,
    alignItems: 'center',
  },
  loadingQR: {
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: theme.surface,
    marginBottom: 16,
  },
  loadingLine: {
    height: 16,
    borderRadius: 4,
    backgroundColor: theme.surface,
    width: '80%',
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  errorText: {
    color: theme.error,
    fontSize: 18,
    fontWeight: '600',
  },
  backButton: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  backButtonText: {
    color: theme.text,
    fontSize: 15,
    fontWeight: '600',
  },
  hero: {
    minHeight: 200,
    justifyContent: 'flex-end',
  },
  heroOverlay: {
    padding: 20,
    paddingBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.35)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  heroTitle: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '700',
    flex: 1,
    marginRight: 12,
  },
  body: {
    padding: 20,
    gap: 24,
  },
  qrSection: {
    alignItems: 'center',
    gap: 12,
  },
  qrContainer: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'white',
    elevation: 4,
    shadowColor: theme.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  qrLabel: {
    color: theme.textMuted,
    fontSize: 13,
  },
  metaGrid: {
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  metaLabel: {
    color: theme.textMuted,
    fontSize: 14,
  },
  metaValue: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '600',
    maxWidth: '60%',
    textAlign: 'right',
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  badgeActive: {
    backgroundColor: 'rgba(0, 231, 255, 0.15)',
  },
  badgeInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  badgeTextActive: {
    color: theme.primary,
  },
  badgeTextInactive: {
    color: theme.textMuted,
  },
  refundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.error,
  },
  refundButtonText: {
    color: theme.error,
    fontSize: 15,
    fontWeight: '700',
  },
});
