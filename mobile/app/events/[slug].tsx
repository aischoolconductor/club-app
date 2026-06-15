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

interface RatingRow {
  id: string;
  user_id: string;
  event_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  user_name: string | null;
  user_avatar: string | null;
}

interface RatingsData {
  ratings: RatingRow[];
  average: number | null;
  distribution: Record<number, number>;
  count: number;
}

function RatingsSection({ eventId }: { eventId: string | null }) {
  const [data, setData] = useState<RatingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchRatings = () => {
    if (!eventId) return;
    setLoading(true);
    trpc.ratings.getEventRatings
      .query({ eventId })
      .then((res: RatingsData) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRatings();
  }, [eventId]);

  const handleSubmit = async () => {
    if (!eventId || myRating < 1 || myRating > 5 || submitting) return;
    setSubmitting(true);
    try {
      await trpc.ratings.submitRating.mutate({
        eventId,
        rating: myRating,
        comment: myComment.trim() || undefined,
      });
      setSubmitted(true);
      setShowForm(false);
      setMyComment("");
      setMyRating(0);
      fetchRatings();
    } catch (err: any) {
      Alert.alert("Error", err.message ?? "Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  };

  function renderStars(rating: number, interactive = false) {
    return (
      <View style={styles.starsRow}>
        {Array.from({ length: 5 }, (_, i) => {
          const filled = i < rating;
          if (interactive) {
            return (
              <TouchableOpacity key={i} onPress={() => setMyRating(i + 1)}>
                <Ionicons
                  name={filled ? "star" : "star-outline"}
                  size={28}
                  color={filled ? theme.primary : theme.border}
                />
              </TouchableOpacity>
            );
          }
          return (
            <Ionicons
              key={i}
              name={filled ? "star" : "star-outline"}
              size={14}
              color={filled ? theme.primary : theme.border}
            />
          );
        })}
      </View>
    );
  }

  if (!eventId) return null;

  return (
    <View style={styles.ratingsSection}>
      <View style={styles.ratingsHeader}>
        <Text style={styles.sectionTitle}>Ratings & Reviews</Text>
        {data && data.count > 0 ? (
          <Text style={styles.ratingCount}>
            {data.count} review{data.count !== 1 ? "s" : ""}
          </Text>
        ) : null}
      </View>

      {loading ? (
        <View style={styles.ratingsCard}>
          {[1, 2].map((i) => (
            <View key={i} style={styles.ratingSkeleton}>
              <View style={styles.ratingSkeletonHeader} />
              <View style={styles.ratingSkeletonBody} />
            </View>
          ))}
        </View>
      ) : data && data.count > 0 ? (
        <View style={styles.ratingsCard}>
          <View style={styles.averageRow}>
            <Text style={styles.averageScore}>{data.average?.toFixed(1)}</Text>
            <View>
              <View style={styles.starsRow}>
                {renderStars(Math.round(data.average ?? 0))}
              </View>
              <Text style={styles.averageLabel}>
                {data.count} rating{data.count !== 1 ? "s" : ""}
              </Text>
            </View>
          </View>

          {data.ratings.map((r) => (
            <View key={r.id} style={styles.ratingItem}>
              <View style={styles.ratingItemHeader}>
                <View style={styles.ratingUser}>
                  <View style={styles.avatarSmall}>
                    <Text style={styles.avatarText}>
                      {(r.user_name ?? "?")
                        .split(" ")
                        .map((p) => p[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </Text>
                  </View>
                  <Text style={styles.userName}>{r.user_name ?? "Member"}</Text>
                </View>
                <View style={styles.starsRow}>{renderStars(r.rating)}</View>
              </View>
              {r.comment ? (
                <Text style={styles.ratingComment}>{r.comment}</Text>
              ) : null}
              <Text style={styles.ratingDate}>
                {new Date(r.created_at).toLocaleDateString("en", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.noRatings}>
          <Ionicons name="star-outline" size={32} color={theme.textMuted} />
          <Text style={styles.noRatingsText}>No ratings yet</Text>
        </View>
      )}

      {isAuthenticated && (
        <View style={styles.rateCta}>
          {!showForm ? (
            <TouchableOpacity
              style={styles.rateButton}
              onPress={() => setShowForm(true)}
            >
              <Ionicons
                name="star-outline"
                size={18}
                color={theme.primary}
                style={{ marginRight: 6 }}
              />
              <Text style={styles.rateButtonText}>
                {submitted ? "Rating submitted" : "Rate this event"}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.rateForm}>
              <Text style={styles.rateFormTitle}>Your rating</Text>

              <View style={styles.starSelector}>
                {renderStars(myRating, true)}
                {myRating > 0 ? (
                  <Text style={styles.starCountText}>{myRating}/5</Text>
                ) : null}
              </View>

              <View style={styles.commentInput}>
                <Text style={styles.commentLabel}>Comment (optional)</Text>
                <Text style={styles.commentPlaceholder}>
                  {myComment || "Share your experience..."}
                </Text>
              </View>

              <View style={styles.rateFormActions}>
                <TouchableOpacity
                  style={[
                    styles.submitRatingButton,
                    (myRating < 1 || submitting) && styles.submitRatingDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={myRating < 1 || submitting}
                >
                  <Text style={styles.submitRatingText}>
                    {submitting ? "Submitting..." : "Submit"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.cancelRatingButton}
                  onPress={() => setShowForm(false)}
                >
                  <Text style={styles.cancelRatingText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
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

          <RatingsSection eventId={event.id} />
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

  // Ratings styles
  ratingsSection: {
    marginTop: 8,
    gap: 12,
  },
  ratingsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingCount: {
    color: theme.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  starsRow: {
    flexDirection: "row",
    gap: 2,
  },
  ratingsCard: {
    borderRadius: 16,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    gap: 16,
  },
  averageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
  },
  averageScore: {
    color: theme.primary,
    fontSize: 40,
    fontWeight: "700",
  },
  averageLabel: {
    color: theme.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  ratingItem: {
    borderRadius: 12,
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 12,
  },
  ratingItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  ratingUser: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  avatarSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.border,
  },
  avatarText: {
    color: theme.textMuted,
    fontSize: 10,
    fontWeight: "700",
  },
  userName: {
    color: theme.text,
    fontSize: 14,
    fontWeight: "600",
  },
  ratingComment: {
    color: theme.textMuted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  ratingDate: {
    color: theme.textMuted,
    fontSize: 10,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 6,
  },
  noRatings: {
    alignItems: "center",
    padding: 24,
    gap: 8,
    borderRadius: 16,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  noRatingsText: {
    color: theme.textMuted,
    fontSize: 14,
  },
  rateCta: {
    marginTop: 4,
  },
  rateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.border,
  },
  rateButtonText: {
    color: theme.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  rateForm: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
    gap: 12,
  },
  rateFormTitle: {
    color: theme.text,
    fontSize: 15,
    fontWeight: "600",
  },
  starSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  starCountText: {
    color: theme.textMuted,
    fontSize: 13,
    marginLeft: 8,
  },
  commentInput: {
    backgroundColor: theme.background,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 10,
    padding: 12,
    minHeight: 44,
  },
  commentLabel: {
    color: theme.textMuted,
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  commentPlaceholder: {
    color: theme.text,
    fontSize: 14,
    lineHeight: 20,
  },
  rateFormActions: {
    flexDirection: "row",
    gap: 10,
  },
  submitRatingButton: {
    flex: 1,
    backgroundColor: theme.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  submitRatingDisabled: {
    opacity: 0.4,
  },
  submitRatingText: {
    color: theme.background,
    fontSize: 14,
    fontWeight: "700",
  },
  cancelRatingButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: "center",
  },
  cancelRatingText: {
    color: theme.textMuted,
    fontSize: 14,
    fontWeight: "600",
  },
  ratingSkeleton: {
    gap: 8,
  },
  ratingSkeletonHeader: {
    height: 14,
    width: "40%",
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  ratingSkeletonBody: {
    height: 60,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
});
