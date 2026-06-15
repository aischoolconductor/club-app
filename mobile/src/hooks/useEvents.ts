import { useState, useEffect, useCallback } from 'react';
import { trpc } from '../api/trpc';

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  date: string;
  venue: string | null;
  category: string | null;
  poster_gradient: string | null;
  description: string | null;
  rich_description: string | null;
  capacity: number | null;
  poster_url: string | null;
  status: string;
}

export function useEvents(category?: string) {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const result: any = await trpc.events.list.query({
        category,
        limit: 50,
        offset: 0,
      });

      setEvents(result.events ?? []);
    } catch (err: any) {
      setError(err.message ?? 'Failed to load events');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, loading, refreshing, error, refresh: () => fetchEvents(true) };
}
