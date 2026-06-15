import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Share,
  Linking,
  Alert,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../src/theme";
import { trpc } from "../../src/api/trpc";
import { useAuth } from "../../src/hooks/useAuth";
import EventPoster from "../../src/components/EventPoster";
import type { EventItem } from "../../src/hooks/useEvents";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function EventDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    trpc.events.getBySlug
      .query({ slug })
      .then((data: any) => setEvent(data))
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleShare = async () => {
    if (!event) return;
    try {
      await Share.share({
        message: `${event.title} — ${event.venue ?? "Venue TBA"} on ${formatDate(event.date)}`,
        title: event.title,
      });
    } catch {
      // user dismissed
    }
  };

  const handleBuy = async () => {
    if (!event) return;

    if (!isAuthenticated) {
      Alert.alert("Sign In Required", "Please sign in to purchase tickets.", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign In", onPress: () => router.push("/profile") },
      ]);
      return;
    }

    setBuying(true);
    try {
      const result: any = await trpc.tickets.createCheckoutSession.mutate({
        eventId: event.id,
        quantity: 1,
      });
      if (result.sessionUrl) {
        await Linking.openURL(result.sessionUrl);
      }
    } catch (err: any) {
      Alert.alert("Error", err.message ?? "Failed to create checkout session.");
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={["bottom"]}>
        <View style={styles.loadingHero} />
        <View style={styles.loadingBody}>
          <View style={styles.loadingLine} />
          <View style={[styles.loadingLine, { width: "60%" }]} />
        </View>
      </SafeAreaView>
    );
  }

  if (!event) {
    return (
      <SafeAreaView style={styles.screen} edges={["bottom"]}>
        <Text style={styles.errorText}>Event not found</Text>
      </SafeAreaView>
    );
  }

  const isSoldOut = event.capacity != null && event.status === "sold_out";

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <ScrollView bounces={false}>
        <EventPoster gradient={event.poster_gradient} title={event.title} />

        <View style={styles.body}>
          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Date</Text>
              <Text style={styles.metaValue}>{formatDate(event.date)}</Text>
            </View>
            {event.venue ? (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Venue</Text>
                <Text style={styles.metaValue}>{event.venue}</Text>
              </View>
            ) : null}
            {event.capacity ? (
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Capacity</Text>
                <Text style={styles.metaValue}>{event.capacity}</Text>
              </View>
            ) : null}
            <View style={styles.metaItem}>
              <Text style={styles.metaLabel}>Price</Text>
              <Text style={[styles.metaValue, { color: theme.accent }]}>
                From $0
              </Text>
            </View>
          </View>

          {event.rich_description || event.description ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>
                {event.rich_description ?? event.description}
              </Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <TouchableOpacity
              style={[
                styles.buyButton,
                isSoldOut ? styles.buyButtonDisabled : styles.buyButtonActive,
                buying && styles.buyButtonLoading,
              ]}
              onPress={handleBuy}
              disabled={isSoldOut || buying}
            >
              {buying ? (
                <Text style={styles.buyButtonTextActive}>Redirecting...</Text>
              ) : isSoldOut ? (
                <>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={theme.textMuted}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.buyButtonTextDisabled}>Sold out</Text>
                </>
              ) : (
                <>
                  <Ionicons
                    name="cart-outline"
                    size={18}
                    color={theme.background}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.buyButtonTextActive}>Buy Ticket</Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
              <Text style={styles.shareButtonText}>Share</Text>
            </TouchableOpacity>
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
  loadingHero: {
    height: 240,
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
    width: "80%",
  },
  body: {
    padding: 20,
    gap: 20,
  },
  metaGrid: {
    gap: 12,
  },
  metaItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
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
    fontWeight: "600",
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    color: theme.text,
    fontSize: 18,
    fontWeight: "700",
  },
  description: {
    color: theme.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 8,
  },
  buyButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  buyButtonActive: {
    backgroundColor: theme.primary,
  },
  buyButtonDisabled: {
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  buyButtonLoading: {
    opacity: 0.7,
  },
  buyButtonTextActive: {
    color: theme.background,
    fontSize: 15,
    fontWeight: "700",
  },
  buyButtonTextDisabled: {
    color: theme.textMuted,
    fontSize: 15,
    fontWeight: "700",
  },
  shareButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  shareButtonText: {
    color: theme.background,
    fontSize: 15,
    fontWeight: "700",
  },
  errorText: {
    color: theme.error,
    fontSize: 16,
    textAlign: "center",
    marginTop: 40,
  },
});
