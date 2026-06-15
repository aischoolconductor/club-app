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
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../src/theme';
import { trpc } from '../../src/api/trpc';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_gradient: string | null;
  emoji: string | null;
  published_at: string | null;
  created_at: string;
}

function parseGradient(gradient: string | null): [string, string] {
  if (!gradient) return [theme.accent, theme.primary];
  const parts = gradient.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return [parts[0], parts[1]];
  if (parts.length === 1) return [parts[0], theme.primary];
  return [theme.accent, theme.primary];
}

function formatDate(iso: string | null): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function SkeletonCard() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonGradient} />
      <View style={styles.skeletonBody}>
        <View style={styles.skeletonLine1} />
        <View style={styles.skeletonLine2} />
        <View style={styles.skeletonLine3} />
      </View>
    </View>
  );
}

export default function BlogScreen() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPosts = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const result: any = await trpc.blog.listPublished.query({ limit: 20, offset: 0 });
      setPosts(result.posts ?? []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </SafeAreaView>
    );
  }

  if (posts.length === 0) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>📝</Text>
          <Text style={styles.emptyTitle}>No stories yet</Text>
          <Text style={styles.emptySubtitle}>Check back soon</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const [color1, color2] = parseGradient(item.cover_gradient);
          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push(`/blog/${item.slug}`)}
              style={styles.cardWrapper}
            >
              <LinearGradient
                colors={[color1, color2]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.card}
              >
                <View style={styles.cardContent}>
                  {item.emoji ? (
                    <Text style={styles.cardEmoji}>{item.emoji}</Text>
                  ) : null}
                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  {item.excerpt ? (
                    <Text style={styles.cardExcerpt} numberOfLines={2}>
                      {item.excerpt}
                    </Text>
                  ) : null}
                  <Text style={styles.cardDate}>
                    {formatDate(item.published_at ?? item.created_at)}
                  </Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchPosts(true)}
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
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    overflow: 'hidden',
  },
  card: {
    minHeight: 140,
  },
  cardContent: {
    padding: 20,
    gap: 8,
  },
  cardEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  cardTitle: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '700',
  },
  cardExcerpt: {
    color: theme.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  cardDate: {
    color: theme.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    color: theme.text,
    fontSize: 20,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: theme.textMuted,
    fontSize: 15,
    marginTop: 4,
  },
  skeletonCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: theme.surface,
    minHeight: 140,
  },
  skeletonGradient: {
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  skeletonBody: {
    padding: 20,
    gap: 10,
  },
  skeletonLine1: {
    height: 20,
    width: '75%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  skeletonLine2: {
    height: 14,
    width: '90%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  skeletonLine3: {
    height: 12,
    width: '40%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginTop: 4,
  },
});
