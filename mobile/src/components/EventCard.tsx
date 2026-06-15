import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

export interface EventCardData {
  id: string;
  slug: string;
  title: string;
  date: string;
  venue: string | null;
  category: string | null;
  poster_gradient: string | null;
}

interface Props {
  event: EventCardData;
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

export default function EventCard({ event }: Props) {
  const { month, day } = formatDate(event.date);
  const [color1, color2] = parseGradient(event.poster_gradient);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push(`/events/${event.slug}`)}
      style={styles.wrapper}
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

        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={2}>{event.title}</Text>
          <Text style={styles.venue} numberOfLines={1}>
            {event.venue ?? 'Venue TBA'}
          </Text>
        </View>

        {event.category ? (
          <View style={styles.categoryChip}>
            <Text style={styles.categoryText}>{event.category}</Text>
          </View>
        ) : null}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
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
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  venue: {
    color: theme.textMuted,
    fontSize: 13,
  },
  categoryChip: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  categoryText: {
    color: theme.primary,
    fontSize: 11,
    fontWeight: '600',
  },
});
