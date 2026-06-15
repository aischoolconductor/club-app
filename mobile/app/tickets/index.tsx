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
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../src/theme';
import { trpc } from '../../src/api/trpc';
import { useAuth } from '../../src/hooks/useAuth';

interface TicketItem {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventVenue: string | null;
  eventPosterGradient: string | null;
  status: string;
}

function parseGradient(gradient: string | null): [string, string] {
  if (!gradient) return [theme.surface, theme.background];
  const parts = gradient.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts[1]];
  if (parts.length === 1) return [parts[0], theme.background];
  return [theme.surface, theme.background];
}

function formatDate(iso: string): { month: string; day: string } {
  const d = new Date(iso);
  const months = [
    'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
    'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
  ];
  return { month: months[d.getMonth()], day: String(d.getDate()).padStart(2, '0') };
}

function formatFullDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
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

function SkeletonCard() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonDate} />
      <View style={styles.skeletonBody}>
        <View style={styles.skeletonLine1} />
        <View style={styles.skeletonLine2} />
      </View>
    </View>
  );
}

function LoadingSkeleton() {
  return (
    <View style={styles.skeletonContainer}>
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
}

export default function TicketsScreen() {
  const { isAuthenticated } = useAuth();
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTickets = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const result: any = await trpc.tickets.listMyTickets.query({});
      setTickets(result.tickets ?? []);
    } catch {
      setTickets([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTickets();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, fetchTickets]);

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.authPrompt}>
          <Ionicons name="ticket-outline" size={64} color={theme.textMuted} />
          <Text style={styles.authTitle}>Your Tickets</Text>
          <Text style={styles.authSubtitle}>Sign in to view your tickets</Text>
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
        <LoadingSkeleton />
      </SafeAreaView>
    );
  }

  if (tickets.length === 0) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.emptyState}>
          <Ionicons name="ticket-outline" size={64} color={theme.textMuted} />
          <Text style={styles.emptyTitle}>No tickets yet</Text>
          <Text style={styles.emptySubtitle}>
            Browse events and grab your tickets
          </Text>
          <Link href="/" asChild>
            <TouchableOpacity style={styles.browseButton}>
              <Ionicons name="calendar-outline" size={20} color={theme.background} style={{ marginRight: 8 }} />
              <Text style={styles.browseButtonText}>Browse Events</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <FlatList
        data={tickets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const { month, day } = formatDate(item.eventDate);
          const [color1, color2] = parseGradient(item.eventPosterGradient);

          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push(`/tickets/${item.id}`)}
              style={styles.cardWrapper}
            >
              <LinearGradient
                colors={[color1, color2]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.card}
              >
                <View style={styles.dateBadge}>
                  <Text style={styles.dateMonth}>{month}</Text>
                  <Text style={styles.dateDay}>{day}</Text>
                </View>

                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.eventTitle}
                  </Text>
                  <Text style={styles.cardDate} numberOfLines={1}>
                    {formatFullDate(item.eventDate)}
                  </Text>
                  <Text style={styles.cardVenue} numberOfLines={1}>
                    {item.eventVenue ?? 'Venue TBA'}
                  </Text>
                </View>

                <StatusBadge status={item.status} />
              </LinearGradient>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchTickets(true)}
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
  browseButton: {
    marginTop: 16,
    flexDirection: 'row',
    backgroundColor: theme.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  browseButtonText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: '700',
  },
  listContent: {
    paddingTop: 12,
    paddingBottom: 24,
  },
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  card: {
    padding: 16,
    minHeight: 110,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  dateBadge: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateMonth: {
    color: theme.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  dateDay: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '700',
  },
  cardBody: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  cardDate: {
    color: theme.textMuted,
    fontSize: 13,
  },
  cardVenue: {
    color: theme.textMuted,
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeActive: {
    backgroundColor: 'rgba(0, 231, 255, 0.15)',
  },
  badgeInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  badgeTextActive: {
    color: theme.primary,
  },
  badgeTextInactive: {
    color: theme.textMuted,
  },
  skeletonContainer: {
    paddingTop: 12,
  },
  skeletonCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: theme.surface,
    padding: 16,
    minHeight: 110,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  skeletonDate: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  skeletonBody: {
    flex: 1,
    gap: 10,
  },
  skeletonLine1: {
    height: 16,
    width: '70%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  skeletonLine2: {
    height: 12,
    width: '45%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
});
