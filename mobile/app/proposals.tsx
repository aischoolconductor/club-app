import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../src/theme';
import { trpc } from '../src/api/trpc';
import { useAuth } from '../src/hooks/useAuth';

interface Proposal {
  id: string;
  title: string;
  description: string;
  proposed_date: string | null;
  expected_attendees: number | null;
  notes: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

function StatusBadge({ status }: { status: Proposal['status'] }) {
  const config: Record<Proposal['status'], { label: string; color: string; bg: string; icon: keyof typeof Ionicons.glyphMap }> = {
    pending: { label: 'Pending', color: theme.primary, bg: 'rgba(0,231,255,0.1)', icon: 'time-outline' },
    approved: { label: 'Approved', color: '#00FF88', bg: 'rgba(0,255,136,0.1)', icon: 'checkmark-circle-outline' },
    rejected: { label: 'Rejected', color: theme.error, bg: 'rgba(255,68,68,0.1)', icon: 'close-circle-outline' },
  };
  const cfg = config[status];

  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <Ionicons name={cfg.icon} size={12} color={cfg.color} />
      <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function ProposalsScreen() {
  const { isAuthenticated } = useAuth();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProposals = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const result: any = await trpc.proposals.listMyProposals.query();
      setProposals(Array.isArray(result) ? result : []);
    } catch {
      setProposals([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProposals();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, fetchProposals]);

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.authPrompt}>
          <Ionicons name="bulb-outline" size={64} color={theme.textMuted} />
          <Text style={styles.authTitle}>Sign in to view proposals</Text>
          <Text style={styles.authSubtitle}>
            Pitch your event idea to the club
          </Text>
          <Link href="/profile" asChild>
            <TouchableOpacity style={styles.authButton}>
              <Ionicons name="log-in-outline" size={20} color={theme.background} style={{ marginRight: 8 }} />
              <Text style={styles.authButtonText}>Sign In</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          {[1, 2].map((i) => (
            <View key={i} style={styles.skeletonCard}>
              <View style={styles.skeletonLine1} />
              <View style={styles.skeletonLine2} />
              <View style={styles.skeletonBadge} />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (proposals.length === 0) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.emptyState}>
          <Ionicons name="bulb-outline" size={64} color={theme.textMuted} />
          <Text style={styles.emptyTitle}>No proposals yet</Text>
          <Text style={styles.emptySubtitle}>
            Got an idea for an event? Pitch it from your profile.
          </Text>
          <Link href="/profile" asChild>
            <TouchableOpacity style={styles.ctaButton}>
              <Ionicons name="add-circle-outline" size={20} color={theme.background} style={{ marginRight: 8 }} />
              <Text style={styles.ctaButtonText}>Propose an event</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <FlatList
        data={proposals}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <StatusBadge status={item.status} />
            </View>
            <Text style={styles.cardDesc} numberOfLines={2}>
              {item.description}
            </Text>
            <View style={styles.cardMeta}>
              {item.proposed_date ? (
                <Text style={styles.metaText}>
                  {formatDate(item.proposed_date)}
                </Text>
              ) : null}
              {item.expected_attendees ? (
                <Text style={styles.metaText}>
                  ~{item.expected_attendees} guests
                </Text>
              ) : null}
            </View>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchProposals(true)}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 24,
  },
  authPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  authTitle: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '700',
    marginTop: 8,
  },
  authSubtitle: {
    color: theme.textMuted,
    fontSize: 15,
    textAlign: 'center',
  },
  authButton: {
    marginTop: 16,
    flexDirection: 'row',
    backgroundColor: theme.primary,
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  authButtonText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 12,
  },
  emptyTitle: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
  },
  emptySubtitle: {
    color: theme.textMuted,
    fontSize: 15,
    textAlign: 'center',
  },
  ctaButton: {
    marginTop: 16,
    flexDirection: 'row',
    backgroundColor: theme.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  ctaButtonText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: '700',
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  cardTitle: {
    color: theme.text,
    fontSize: 17,
    fontWeight: '700',
    flex: 1,
  },
  cardDesc: {
    color: theme.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  cardMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 10,
  },
  metaText: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  loadingContainer: {
    paddingTop: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  skeletonCard: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: theme.surface,
    gap: 10,
  },
  skeletonLine1: {
    height: 18,
    width: '60%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  skeletonLine2: {
    height: 14,
    width: '85%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  skeletonBadge: {
    height: 24,
    width: 80,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignSelf: 'flex-end',
    marginTop: -28,
  },
});
