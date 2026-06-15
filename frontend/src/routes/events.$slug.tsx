import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ClubHeader, MobileTabBar, ClubFooter } from "@/components/app/club-chrome";
import { EventPoster } from "@/components/app/event-card";
import type { ClubEvent, EventCategory } from "@/lib/mock-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc-client";
import { ArrowLeft, Calendar, MapPin, Share2, Star, Ticket, Users, Loader2 } from "lucide-react";

export const Route = createFileRoute("/events/$slug")({
  head: () => ({
    meta: [
      { title: "Event — VELVET/NOIR" },
      { name: "description", content: "Event details at VELVET/NOIR." },
    ],
  }),
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center">
      <div className="text-center">
        <h1 className="font-display text-3xl">Event not found</h1>
        <Link to="/" className="mt-4 inline-block text-neon-cyan">
          ← Back to events
        </Link>
      </div>
    </div>
  ),
  component: EventDetail,
});

type ApiEvent = {
  id: string;
  title: string;
  slug: string;
  date: string;
  end_date: string | null;
  venue: string | null;
  address: string | null;
  category: string | null;
  capacity: number | null;
  sold: number | null;
  status: string;
  poster_gradient: string | null;
  poster_url: string | null;
  rich_description: string | null;
  description: string | null;
  ticket_types?: Array<{
    name: string;
    price: number;
    quantity_available: number;
    quantity_sold: number;
  }>;
  [key: string]: unknown;
};

function mapApiEvent(api: ApiEvent): ClubEvent {
  const ticketTypes = api.ticket_types?.map((t) => ({
    name: t.name,
    price: t.price,
    capacity: t.quantity_available,
    sold: t.quantity_sold,
  }));

  return {
    id: api.id,
    slug: api.slug,
    title: api.title,
    date: api.date,
    endDate: api.end_date ?? undefined,
    location: api.venue ?? "TBA",
    capacity: api.capacity ?? 0,
    sold: api.sold ?? undefined,
    category: (api.category as EventCategory) ?? "Music",
    status: (api.status as ClubEvent["status"]) ?? "published",
    posterGradient: api.poster_gradient ?? "linear-gradient(135deg, #ff2bd6, #7a00ff, #00e7ff)",
    posterUrl: api.poster_url ?? undefined,
    description: api.rich_description ?? api.description ?? "",
    ticketTypes,
  };
}

function EventDetail() {
  const { slug } = Route.useParams();
  const [event, setEvent] = useState<ClubEvent | null>(null);
  const [apiEventId, setApiEventId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    trpc.events.getBySlug
      .query({ slug })
      .then((result: ApiEvent | null) => {
        if (cancelled) return;
        if (!result) {
          setEvent(null);
        } else {
          const mapped = mapApiEvent(result as unknown as ApiEvent);
          setEvent(mapped);
          setApiEventId(result.id);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load event");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleBuy = async () => {
    if (!apiEventId) return;
    const token = localStorage.getItem("auth_token");
    if (!token) {
      setBuyError("sign-in");
      return;
    }
    setBuying(true);
    setBuyError(null);
    try {
      const result = await trpc.tickets.createCheckoutSession.mutate({
        eventId: apiEventId,
        quantity: 1,
      });
      if (result.sessionUrl) {
        window.location.href = result.sessionUrl;
      }
    } catch (err: unknown) {
      setBuyError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setBuying(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen pb-32 md:pb-0">
        <ClubHeader />
        <Skeleton className="h-[60vh] min-h-105 w-full rounded-none" />
        <div className="mx-auto max-w-7xl px-5 pt-10">
          <div className="grid gap-10 md:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <div className="grid gap-4 sm:grid-cols-3">
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
              </div>
            </div>
            <Skeleton className="h-64 w-full rounded-3xl" />
          </div>
        </div>
        <ClubFooter />
        <MobileTabBar />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen pb-32 md:pb-0">
        <ClubHeader />
        <div className="grid min-h-[60vh] place-items-center">
          <div className="text-center">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-neon-magenta/10 text-2xl">
              ⚠️
            </div>
            <h1 className="font-display text-2xl text-neon-magenta">Failed to load event</h1>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <Link to="/" className="mt-4 inline-block text-neon-cyan">
              ← Back to events
            </Link>
          </div>
        </div>
        <ClubFooter />
        <MobileTabBar />
      </div>
    );
  }

  // 404: API returned null
  if (!event) {
    return (
      <div className="min-h-screen pb-32 md:pb-0">
        <ClubHeader />
        <div className="grid min-h-[60vh] place-items-center">
          <div className="text-center">
            <h1 className="font-display text-3xl">Event not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              This event may have been removed or is no longer available.
            </p>
            <Link to="/" className="mt-4 inline-block text-neon-cyan">
              ← Back to events
            </Link>
          </div>
        </div>
        <ClubFooter />
        <MobileTabBar />
      </div>
    );
  }

  // Event loaded
  const d = new Date(event.date);
  const date = d.toLocaleString("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const time = d.toLocaleString("en", { hour: "2-digit", minute: "2-digit", hour12: false });
  const hasCapacity = event.capacity > 0;
  const hasTicketTypes = event.ticketTypes && event.ticketTypes.length > 0;
  const soldOut = hasTicketTypes
    ? event.ticketTypes!.every((t) => t.sold >= t.capacity)
    : event.capacity > 0 && (event.sold ?? 0) >= event.capacity;

  return (
    <div className="min-h-screen pb-32 md:pb-0">
      <ClubHeader />

      <div className="relative h-[60vh] min-h-105 w-full overflow-hidden">
        <EventPoster event={event} className="h-full w-full rounded-none" />
        <div className="absolute inset-0 bg-linear-to-b from-background/30 via-background/60 to-background" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-5 pb-8">
            <div>
              <Link
                to="/"
                className="mb-4 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-3 w-3" /> Calendar
              </Link>
              <div className="chip mb-3 border-foreground/20 bg-background/40 text-foreground">
                {event.category}
                {event.emoji ? ` · ${event.emoji}` : ""}
              </div>
              <h1 className="max-w-3xl font-display text-4xl font-bold tracking-tight md:text-6xl">
                {event.title}
              </h1>
            </div>
            <button className="hidden h-11 w-11 shrink-0 place-items-center rounded-full border border-hairline bg-background/40 backdrop-blur md:grid">
              <Share2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-10 md:grid-cols-[1fr_360px]">
        <div>
          <div className="grid gap-4 sm:grid-cols-3">
            <InfoRow icon={Calendar} label="Date & time" value={`${date} · ${time}`} />
            <InfoRow icon={MapPin} label="Venue" value={event.location} />
            <InfoRow
              icon={Users}
              label="Capacity"
              value={hasCapacity ? `${event.capacity} guests` : "TBA"}
            />
          </div>

          {event.description && (
            <div className="mt-10">
              <h2 className="mb-3 font-display text-2xl font-bold tracking-tight">
                About the night
              </h2>
              <div
                className="text-base leading-relaxed text-foreground/85"
                dangerouslySetInnerHTML={{ __html: event.description }}
              />
              <p className="mt-4 text-base leading-relaxed text-foreground/85">
                Doors open one hour before. The kitchen serves until 23:30. Members may bring one
                guest with prior notice to the concierge. Photography is at the artists' discretion
                only.
              </p>
            </div>
          )}

          <RatingsSection eventId={apiEventId} />

          <div className="mt-10">
            <h3 className="mb-3 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              House rules
            </h3>
            <ul className="grid gap-2 text-sm text-foreground/80 sm:grid-cols-2">
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">
                No phones on the dance floor
              </li>
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">
                Dress code: dark elegant
              </li>
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">
                21+ with valid ID
              </li>
              <li className="rounded-xl border border-hairline bg-surface/60 px-4 py-3">
                One +1 per member, by request
              </li>
            </ul>
          </div>
        </div>

        <aside className="md:sticky md:top-24 md:self-start">
          <div className="rounded-3xl border border-hairline bg-card p-6 neon-glow">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Entry
                </div>
                <div className="font-display text-4xl font-bold">
                  {hasTicketTypes ? (
                    <span className="text-lg font-normal">
                      From{" "}
                      <span className="font-display text-4xl font-bold">
                        €{Math.min(...event.ticketTypes!.map((t) => t.price))}
                      </span>
                    </span>
                  ) : (
                    "Tickets"
                  )}
                </div>
              </div>
              {event.rating && (
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    Rated
                  </div>
                  <div className="font-display text-2xl">★ {event.rating}</div>
                </div>
              )}
            </div>

            {/* Capacity bar */}
            {hasCapacity && (
              <div className="mt-5">
                <div className="mb-1 flex justify-between text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  <span>Capacity</span>
                  <span>{event.capacity}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full bg-linear-to-r from-neon-cyan to-neon-magenta opacity-30"
                    style={{ width: "100%" }}
                  />
                </div>
              </div>
            )}

            {/* Ticket types */}
            {hasTicketTypes && (
              <div className="mt-5 space-y-2">
                <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Ticket types
                </div>
                {event.ticketTypes!.map((t, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-hairline bg-surface/60 px-3 py-2"
                  >
                    <span className="text-sm font-medium">{t.name}</span>
                    <span className="text-sm font-semibold">
                      {t.price === 0 ? "Free" : `€${t.price}`}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="relative mt-6">
              {/* Buy error */}
              {buyError && buyError !== "sign-in" && (
                <p className="mb-2 text-center text-xs text-destructive">{buyError}</p>
              )}

              {/* Sold out */}
              {soldOut ? (
                <button
                  disabled
                  className="w-full rounded-full border border-hairline py-3.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground opacity-50 cursor-not-allowed"
                >
                  <span className="inline-flex items-center gap-2">
                    <Ticket className="h-4 w-4" />
                    Sold out
                  </span>
                </button>
              ) : buyError === "sign-in" ? (
                <Link
                  to="/auth/login"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta py-3.5 text-sm font-semibold uppercase tracking-wider text-background neon-glow"
                >
                  <Ticket className="h-4 w-4" />
                  Sign in to buy
                </Link>
              ) : (
                <button
                  onClick={handleBuy}
                  disabled={buying}
                  className="w-full rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta py-3.5 text-sm font-semibold uppercase tracking-wider text-background neon-glow disabled:opacity-60"
                >
                  <span className="inline-flex items-center gap-2">
                    <Ticket className="h-4 w-4" />
                    {buying ? "Redirecting…" : "Buy ticket"}
                  </span>
                </button>
              )}
            </div>

            <Link
              to="/auth/login"
              className="mt-2 block w-full rounded-full border border-hairline py-2.5 text-center text-xs text-muted-foreground hover:text-foreground"
            >
              Members: sign in to use code
            </Link>

            <div className="mt-6 border-t border-hairline pt-4 text-xs text-muted-foreground">
              Secure checkout via Stripe. Refunds available up to 48h before the event.
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-hairline glass p-3 md:hidden">
        {buyError && buyError !== "sign-in" && (
          <p className="mb-2 text-center text-xs text-destructive">{buyError}</p>
        )}
        {soldOut ? (
          <button
            disabled
            className="flex w-full items-center justify-between rounded-full border border-hairline px-5 py-3.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground opacity-50"
          >
            <span>Sold out</span>
            <Ticket className="h-4 w-4" />
          </button>
        ) : buyError === "sign-in" ? (
          <Link
            to="/auth/login"
            className="flex w-full items-center justify-between rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-5 py-3.5 text-sm font-semibold uppercase tracking-wider text-background"
          >
            <span>Sign in to buy</span>
            <Ticket className="h-4 w-4" />
          </Link>
        ) : (
          <button
            onClick={handleBuy}
            disabled={buying}
            className="flex w-full items-center justify-between rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-5 py-3.5 text-sm font-semibold uppercase tracking-wider text-background disabled:opacity-60"
          >
            <span>{buying ? "Redirecting…" : "Buy ticket"}</span>
            <Ticket className="h-4 w-4" />
          </button>
        )}
      </div>

      <ClubFooter />
      <MobileTabBar />
    </div>
  );
}

type RatingWithUser = {
  id: string;
  user_id: string;
  event_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  user_name: string | null;
  user_avatar: string | null;
};

type RatingsData = {
  ratings: RatingWithUser[];
  average: number | null;
  distribution: Record<number, number>;
  count: number;
};

function RatingsSection({ eventId }: { eventId: string | null }) {
  const [data, setData] = useState<RatingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;

  const fetchRatings = useCallback(() => {
    if (!eventId) return;
    setLoading(true);
    trpc.ratings.getEventRatings
      .query({ eventId })
      .then((res: RatingsData) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [eventId]);

  useEffect(() => {
    fetchRatings();
  }, [fetchRatings]);

  const handleSubmit = async () => {
    if (!eventId || myRating < 1 || myRating > 5 || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await trpc.ratings.submitRating.mutate({
        eventId,
        rating: myRating,
        comment: myComment.trim() || undefined,
      });
      setSubmitted(true);
      setShowForm(false);
      fetchRatings();
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  };

  function renderStars(rating: number, interactive = false) {
    return Array.from({ length: 5 }, (_, i) => {
      const filled = i < rating;
      if (interactive) {
        return (
          <button
            key={i}
            type="button"
            onClick={() => setMyRating(i + 1)}
            className={`text-xl transition ${filled ? "text-neon-cyan" : "text-muted-foreground/30 hover:text-neon-cyan/50"}`}
          >
            {filled ? "★" : "☆"}
          </button>
        );
      }
      return (
        <span key={i} className={filled ? "text-neon-cyan" : "text-muted-foreground/20"}>
          ★
        </span>
      );
    });
  }

  if (!eventId) return null;

  return (
    <div className="mt-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold tracking-tight">Ratings & Reviews</h2>
        {data && data.count > 0 && (
          <span className="text-xs text-muted-foreground">
            {data.count} review{data.count !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-4 rounded-3xl border border-hairline bg-card p-6">
          {[1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : data && data.count > 0 ? (
        <div className="rounded-3xl border border-hairline bg-card p-6">
          {/* Average */}
          <div className="mb-6 flex items-center gap-4 rounded-2xl border border-hairline bg-surface/60 p-4">
            <div className="font-display text-5xl font-bold text-neon-cyan">
              {data.average?.toFixed(1)}
            </div>
            <div>
              <div className="flex gap-0.5 text-lg">
                {renderStars(Math.round(data.average ?? 0))}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {data.count} rating{data.count !== 1 ? "s" : ""}
              </div>
            </div>
          </div>

          {/* Ratings list */}
          <div className="space-y-4">
            {data.ratings.map((r) => (
              <div key={r.id} className="rounded-xl border border-hairline bg-surface/60 p-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="grid h-7 w-7 place-items-center rounded-full bg-surface-2 text-[10px] font-bold">
                      {(r.user_name ?? "?")
                        .split(" ")
                        .map((p) => p[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </div>
                    <span className="text-sm font-medium">{r.user_name ?? "Member"}</span>
                  </div>
                  <div className="flex gap-0.5 text-sm">{renderStars(r.rating)}</div>
                </div>
                {r.comment && (
                  <p className="text-sm leading-relaxed text-foreground/80">{r.comment}</p>
                )}
                <div className="mt-1.5 text-[10px] text-muted-foreground">
                  {new Date(r.created_at).toLocaleDateString("en", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-hairline bg-card p-8 text-center">
          <Star className="mx-auto h-8 w-8 text-muted-foreground/40" />
          <p className="mt-2 text-sm text-muted-foreground">No ratings yet</p>
        </div>
      )}

      {/* Rate form */}
      {token && (
        <div className="mt-4">
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs font-medium text-muted-foreground transition hover:border-neon-cyan hover:text-neon-cyan"
            >
              <Star className="h-3.5 w-3.5" />
              {submitted ? "Rating submitted ✓" : "Rate this event"}
            </button>
          ) : (
            <div className="rounded-2xl border border-hairline bg-card p-5">
              <h3 className="mb-3 font-medium text-sm">Your rating</h3>

              {/* Star selector */}
              <div className="mb-3 flex items-center gap-1">
                {renderStars(myRating, true)}
                {myRating > 0 && (
                  <span className="ml-2 text-xs text-muted-foreground">{myRating}/5</span>
                )}
              </div>

              {/* Comment */}
              <Textarea
                value={myComment}
                onChange={(e) => setMyComment(e.target.value)}
                placeholder="Share your experience (optional)"
                maxLength={1000}
                rows={3}
                className="mb-3 resize-none border-hairline bg-surface/60 text-sm"
              />

              {submitError && <p className="mb-3 text-xs text-destructive">{submitError}</p>}

              <div className="flex items-center gap-2">
                <button
                  onClick={handleSubmit}
                  disabled={myRating < 1 || submitting}
                  className="rounded-full bg-linear-to-r from-neon-cyan to-neon-magenta px-5 py-2 text-xs font-semibold uppercase tracking-wider text-background disabled:opacity-40"
                >
                  {submitting ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Submitting
                    </span>
                  ) : (
                    "Submit"
                  )}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="rounded-full border border-hairline px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-card p-4">
      <div className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {label}
      </div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
