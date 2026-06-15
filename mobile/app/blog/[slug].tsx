import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { WebView } from 'react-native-webview';
import { theme } from '../../src/theme';
import { trpc } from '../../src/api/trpc';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  body: string;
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

const htmlWrapper = (body: string): string => `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
  body {
    font-family: -apple-system, system-ui, sans-serif;
    font-size: 17px;
    line-height: 1.6;
    color: #F5F0FF;
    background: #130928;
    padding: 0;
    margin: 0;
  }
  h1, h2, h3 { color: #F5F0FF; }
  p { color: #9B8EC0; margin-bottom: 16px; }
  a { color: #00E7FF; }
  img { max-width: 100%; height: auto; border-radius: 8px; }
  blockquote {
    border-left: 3px solid #FF2BD6;
    padding-left: 16px;
    margin: 16px 0;
    color: #F5F0FF;
    font-style: italic;
  }
</style>
</head>
<body>${body}</body>
</html>
`;

export default function BlogPostScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const { width } = useWindowDimensions();

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    trpc.blog.getBySlug
      .query({ slug })
      .then((data: any) => setPost(data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.loadingHero} />
        <View style={styles.loadingBody}>
          <View style={styles.loadingLine} />
          <View style={[styles.loadingLine, { width: '60%' }]} />
        </View>
      </SafeAreaView>
    );
  }

  if (!post) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.errorState}>
          <Ionicons name="alert-circle-outline" size={48} color={theme.error} />
          <Text style={styles.errorText}>Post not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const [color1, color2] = parseGradient(post.cover_gradient);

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
            {post.emoji ? (
              <Text style={styles.heroEmoji}>{post.emoji}</Text>
            ) : null}
            <Text style={styles.heroDate}>
              {formatDate(post.published_at ?? post.created_at)}
            </Text>
            <Text style={styles.heroTitle}>{post.title}</Text>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {post.excerpt ? (
            <Text style={styles.excerpt}>{post.excerpt}</Text>
          ) : null}
          <WebView
            originWhitelist={['*']}
            source={{ html: htmlWrapper(post.body) }}
            style={{ width: width - 40, height: 600 }}
            scrollEnabled={false}
            scalesPageToFit={false}
          />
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
    height: 300,
    backgroundColor: theme.surface,
  },
  loadingBody: {
    padding: 20,
    gap: 12,
  },
  loadingLine: {
    height: 16,
    borderRadius: 4,
    backgroundColor: theme.surface,
    width: '80%',
  },
  hero: {
    minHeight: 300,
    justifyContent: 'flex-end',
  },
  heroOverlay: {
    padding: 20,
    paddingBottom: 32,
    backgroundColor: 'rgba(0,0,0,0.4)',
    gap: 8,
  },
  heroEmoji: {
    fontSize: 40,
    marginBottom: -4,
  },
  heroDate: {
    color: theme.textMuted,
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    color: theme.text,
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  body: {
    padding: 20,
  },
  excerpt: {
    color: theme.text,
    fontSize: 18,
    fontWeight: '300',
    lineHeight: 28,
    marginBottom: 20,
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
});
