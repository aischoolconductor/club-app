import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../src/theme';
import { trpc } from '../src/api/trpc';

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: string;
  image_url: string | null;
  is_available: boolean;
}

interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  items: MenuItem[];
}

const EMOJI_MAP: Record<string, string> = {
  Bar: '🍸',
  Kitchen: '🍽️',
  Specials: '✨',
};

function formatPrice(price: string): string {
  const num = parseFloat(price);
  if (isNaN(num)) return price;
  return `$${num.toFixed(2)}`;
}

export default function MenuScreen() {
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  useEffect(() => {
    trpc.menu.getMenu
      .query()
      .then((data: any) => {
        setCategories(data ?? []);
        if (data && data.length > 0) {
          setActiveCategory(data[0].name);
        }
      })
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredCategories = activeCategory
    ? categories.filter((c) => c.name === activeCategory)
    : categories;

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <View style={styles.skeletonLine} />
          <View style={[styles.skeletonLine, { width: '60%' }]} />
          <View style={styles.skeletonCard} />
          <View style={styles.skeletonCard} />
        </View>
      </SafeAreaView>
    );
  }

  if (categories.length === 0) {
    return (
      <SafeAreaView style={styles.screen} edges={['bottom']}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🍽️</Text>
          <Text style={styles.emptyTitle}>Menu coming soon</Text>
          <Text style={styles.emptySubtitle}>
            Check back for new additions
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabRow}
        style={styles.tabContainer}
      >
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.name}
            style={[
              styles.tab,
              activeCategory === cat.name && styles.tabActive,
            ]}
            onPress={() => setActiveCategory(cat.name)}
          >
            <Text style={styles.tabEmoji}>
              {EMOJI_MAP[cat.name] ?? '📋'}
            </Text>
            <Text
              style={[
                styles.tabText,
                activeCategory === cat.name && styles.tabTextActive,
              ]}
            >
              {cat.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        bounces={false}
      >
        {filteredCategories.map((cat) => (
          <View key={cat.id} style={styles.categorySection}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryTitle}>
                {EMOJI_MAP[cat.name] ?? ''} {cat.name}
              </Text>
              <Text style={styles.categoryCount}>
                {cat.items.length} items
              </Text>
            </View>
            {cat.description ? (
              <Text style={styles.categoryDesc}>{cat.description}</Text>
            ) : null}
            {cat.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.description ? (
                    <Text style={styles.itemDesc} numberOfLines={2}>
                      {item.description}
                    </Text>
                  ) : null}
                </View>
                <Text style={styles.itemPrice}>{formatPrice(item.price)}</Text>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background,
  },
  tabContainer: {
    maxHeight: 80,
  },
  tabRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 6,
  },
  tabActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  tabEmoji: {
    fontSize: 16,
  },
  tabText: {
    color: theme.textMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  tabTextActive: {
    color: theme.background,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  categoryTitle: {
    color: theme.text,
    fontSize: 22,
    fontWeight: '700',
  },
  categoryCount: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  categoryDesc: {
    color: theme.textMuted,
    fontSize: 14,
    marginBottom: 12,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    gap: 12,
  },
  itemInfo: {
    flex: 1,
    gap: 4,
  },
  itemName: {
    color: theme.text,
    fontSize: 16,
    fontWeight: '600',
  },
  itemDesc: {
    color: theme.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  itemPrice: {
    color: theme.primary,
    fontSize: 16,
    fontWeight: '700',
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
  loadingContainer: {
    padding: 20,
    gap: 12,
  },
  skeletonLine: {
    height: 16,
    borderRadius: 4,
    backgroundColor: theme.surface,
    width: '80%',
  },
  skeletonCard: {
    height: 80,
    borderRadius: 12,
    backgroundColor: theme.surface,
  },
});
