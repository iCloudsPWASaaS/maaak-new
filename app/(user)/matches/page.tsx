"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  Bookmark,
  Check,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { WatermarkedPhoto } from "@/components/SecurityProtectionLayer";

type TabKey = "recommended" | "new" | "saved";

interface ApiMatch {
  id: string;
  first_name: string;
  age: number | null;
  city: string | null;
  relationship_status: string | null;
  has_children: boolean;
  children_count: string | null;
  photos?: { id: string; url: string; watermark?: string }[];
  my_action?: string | null;
  compatibility?: {
    mutual_score?: number | null;
    match_reasons?: string[] | null;
  } | null;
}

interface TabDefinition {
  key: TabKey;
  label: string;
  icon: LucideIcon;
}

const TABS: TabDefinition[] = [
  { key: "recommended", label: "Recommended", icon: Star },
  { key: "new", label: "New Matches", icon: Sparkles },
  { key: "saved", label: "Saved", icon: Bookmark },
];

const FALLBACK_REASONS = [
  "Similar relationship goals",
  "Aligned values and outlook",
  "Compatible future plans",
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A6A1E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFBF5]";

function isLikedAction(action?: string | null) {
  return action === "like" || action === "thumbs_up";
}

function isSavedAction(action?: string | null) {
  return isLikedAction(action) || action === "bookmark";
}

function childrenLabel(match: ApiMatch) {
  if (!match.has_children) return "No children";
  const count = match.children_count ? String(match.children_count).trim() : "";
  if (!count) return "Has children";
  const numeric = Number(count);
  if (Number.isFinite(numeric)) {
    return `${count} ${numeric === 1 ? "child" : "children"}`;
  }
  return `${count} ${count === "1" ? "child" : "children"}`;
}

export default function MyMatchesPage() {
  const [matches, setMatches] = useState<ApiMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("recommended");
  const [dismissed, setDismissed] = useState<Set<string>>(() => new Set());
  const [passing, setPassing] = useState<Set<string>>(() => new Set());
  const [pendingBookmark, setPendingBookmark] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadMatches = useCallback(async (recalculate = false) => {
    setError(null);
    if (recalculate) {
      try {
        await fetch("/api/v1/matches/recalculate", { method: "POST" });
      } catch {
        // Recalculation is best-effort; still fetch the latest recommendations.
      }
    }

    const res = await fetch("/api/v1/matches/recommended", {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error("We couldn't load your matches. Please try again.");
    }
    const json = await res.json();
    const items: ApiMatch[] = Array.isArray(json?.data?.recommended)
      ? json.data.recommended
      : [];
    setMatches(items);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await loadMatches();
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadMatches]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const available = useMemo(
    () => matches.filter((match) => !dismissed.has(match.id)),
    [matches, dismissed],
  );

  const counts: Record<TabKey, number> = {
    recommended: available.length,
    new: available.filter((match) => !match.my_action).length,
    saved: available.filter((match) => isSavedAction(match.my_action)).length,
  };

  const visibleCards = useMemo(() => {
    if (activeTab === "saved") {
      return available.filter((match) => isSavedAction(match.my_action));
    }
    if (activeTab === "new") {
      return available.filter((match) => !match.my_action);
    }
    return available;
  }, [activeTab, available]);

  function showToast(message: string) {
    setToast(message);
  }

  function setAction(id: string, action: string | null) {
    setMatches((current) =>
      current.map((match) =>
        match.id === id ? { ...match, my_action: action } : match,
      ),
    );
  }

  async function handleLike(match: ApiMatch) {
    const liked = isLikedAction(match.my_action);
    const previous = match.my_action ?? null;
    setAction(match.id, liked ? null : "like");

    try {
      const res = await fetch(`/api/v1/profiles/${match.id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: liked ? "none" : "like" }),
      });
      if (!res.ok) throw new Error();
      showToast(liked ? "Like removed." : "Added to your likes.");
    } catch {
      setAction(match.id, previous);
      showToast("Could not update like. Please try again.");
    }
  }

  async function handleBookmark(match: ApiMatch) {
    if (pendingBookmark === match.id) return;
    setPendingBookmark(match.id);

    try {
      const res = await fetch(`/api/v1/profiles/${match.id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bookmark" }),
      });
      if (!res.ok) throw new Error();

      const json = await res.json();
      const removed = Boolean(json?.data?.removed);
      setAction(match.id, removed ? null : "bookmark");
      showToast(removed ? "Removed from saved." : "Saved to your bookmarks.");
    } catch {
      showToast("Could not update saved profiles. Please try again.");
    } finally {
      setPendingBookmark(null);
    }
  }

  async function handlePass(match: ApiMatch) {
    if (passing.has(match.id) || dismissed.has(match.id)) return;
    setPassing((current) => new Set(current).add(match.id));

    try {
      const res = await fetch(`/api/v1/profiles/${match.id}/dislike`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "thumbs_down" }),
      });
      if (!res.ok) throw new Error();

      setAction(match.id, "thumbs_down");
      window.setTimeout(() => {
        setDismissed((current) => new Set(current).add(match.id));
        setPassing((current) => {
          const next = new Set(current);
          next.delete(match.id);
          return next;
        });
        showToast("Profile passed.");
      }, 320);
    } catch {
      setPassing((current) => {
        const next = new Set(current);
        next.delete(match.id);
        return next;
      });
      showToast("Could not pass on this profile. Please try again.");
    }
  }

  async function handleRefresh() {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await loadMatches(true);
      setDismissed(new Set());
      setPassing(new Set());
      showToast("Your matches have been refreshed.");
    } catch (err) {
      setError((err as Error).message);
      showToast("Could not refresh matches.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleRetry() {
    setLoading(true);
    try {
      await loadMatches();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function handleTabKeyDown(event: React.KeyboardEvent, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + direction + TABS.length) % TABS.length;
    const nextKey = TABS[nextIndex].key;
    setActiveTab(nextKey);
    document.getElementById(`matches-tab-${nextKey}`)?.focus();
  }

  return (
    <div className="space-y-8 pt-6 lg:pt-0">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-24 z-50 rounded-full border border-[#9A6A1E]/40 bg-[#1E1610] px-5 py-3 text-xs font-semibold text-[#F4ECDF] shadow-xl sm:right-6 lg:bottom-6"
        >
          {toast}
        </div>
      )}

      <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[32px] leading-tight font-bold tracking-tight text-[#1E1610] sm:text-[40px]">
            My Matches
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B5D4F]">
            Discover people who share your values, relationship goals and vision
            for the future.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          aria-busy={refreshing}
          className={`inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#1E1610] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2A2018] disabled:cursor-not-allowed disabled:opacity-80 sm:self-center ${FOCUS_RING}`}
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{refreshing ? "Refreshing..." : "Refresh Matches"}</span>
        </button>
      </header>

      <div
        role="tablist"
        aria-label="Match categories"
        className="flex flex-wrap gap-3"
      >
        {TABS.map((tab, index) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              id={`matches-tab-${tab.key}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="matches-grid"
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveTab(tab.key)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${FOCUS_RING} ${
                active
                  ? "bg-[#9A6A1E] text-white shadow-sm hover:bg-[#84590F]"
                  : "bg-[#F1E9DC] text-[#1E1610] hover:bg-[#E8DDCB]"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              <span>
                {tab.label} ({counts[tab.key]})
              </span>
            </button>
          );
        })}
      </div>

      <section
        id="matches-grid"
        role="tabpanel"
        aria-busy={refreshing || loading}
        className={`grid grid-cols-1 gap-5 transition duration-300 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 ${
          refreshing ? "opacity-60" : "opacity-100"
        }`}
      >
        {loading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl bg-[#FFFBF5] shadow-[0_4px_16px_rgba(64,45,22,0.06)]"
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-[#EFE8DC]" />
              <div className="space-y-3 p-5">
                <div className="h-6 w-1/2 animate-pulse rounded bg-[#EFE8DC]" />
                <div className="h-3 w-3/4 animate-pulse rounded bg-[#EFE8DC]" />
                <div className="h-3 w-1/3 animate-pulse rounded bg-[#EFE8DC]" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-[#EFE8DC]" />
                <div className="h-3 w-3/5 animate-pulse rounded bg-[#EFE8DC]" />
              </div>
            </div>
          ))
        ) : error ? (
          <div className="col-span-full rounded-2xl border border-[#E6D9C6] bg-[#FFFBF5] p-10 text-center">
            <p className="text-base font-bold text-[#1E1610]">
              We couldn&apos;t load your matches
            </p>
            <p className="mt-1 text-sm text-[#6B5D4F]">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className={`mt-4 inline-flex items-center gap-2 rounded-full bg-[#9A6A1E] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#84590F] ${FOCUS_RING}`}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : visibleCards.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-[#E6D9C6] bg-[#FFFBF5] p-10 text-center">
            <p className="text-base font-bold text-[#1E1610]">
              {activeTab === "saved"
                ? "No saved matches yet"
                : activeTab === "new"
                  ? "No new matches right now"
                  : "No matches to show"}
            </p>
            <p className="mt-1 text-sm text-[#6B5D4F]">
              {activeTab === "saved"
                ? "Tap the bookmark on a profile to save it here."
                : "Try refreshing your matches to see more people."}
            </p>
          </div>
        ) : (
          visibleCards.map((match) => {
            const isLiked = isLikedAction(match.my_action);
            const isSaved = isSavedAction(match.my_action);
            const isPassing = passing.has(match.id);
            const score = Math.round(
              Number(match.compatibility?.mutual_score ?? 0),
            );
            const reasons = (match.compatibility?.match_reasons ?? [])
              .filter(Boolean)
              .slice(0, 3);
            const displayReasons = reasons.length ? reasons : FALLBACK_REASONS;
            const meta = [
              match.city,
              match.relationship_status,
              childrenLabel(match),
            ]
              .filter(Boolean)
              .join(" • ");

            return (
              <article
                key={match.id}
                className={`flex min-w-0 flex-col overflow-hidden rounded-2xl bg-[#FFFBF5] shadow-[0_4px_16px_rgba(64,45,22,0.06)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(64,45,22,0.12)] ${
                  isPassing ? "pointer-events-none scale-95 opacity-0" : ""
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4ECDF]">
                  <WatermarkedPhoto
                    src={
                      match.photos?.[0]?.url ||
                      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={`Profile photo of ${match.first_name}`}
                    className="h-full w-full"
                    fit="contain"
                    showWatermark={false}
                  />
                  <span className="absolute right-3 bottom-3 rounded-full bg-[#9A6A1E] px-3 py-1 text-xs font-bold text-white shadow-sm">
                    {score}% Match
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h2 className="text-xl leading-tight font-bold text-[#1E1610]">
                    {match.first_name}
                    {match.age ? `, ${match.age}` : ""}
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#6B5D4F] break-words">
                    {meta}
                  </p>

                  <p className="mt-3 text-sm font-bold text-[#9A6A1E]">
                    Why you may connect
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {displayReasons.map((reason) => (
                      <li
                        key={reason}
                        className="flex items-start gap-2 text-[13px] leading-snug text-[#3D362D]"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E7EFDD]">
                          <Check
                            className="h-3 w-3 text-[#5F7A3F]"
                            strokeWidth={3}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="break-words">{reason}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    <Link
                      href={`/profiles/${match.id}`}
                      className={`inline-flex items-center justify-center rounded-full bg-[#9A6A1E] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#84590F] ${FOCUS_RING}`}
                    >
                      View Profile
                    </Link>

                    <div className="ml-auto flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleLike(match)}
                        title={isLiked ? "Remove like" : "Like this profile"}
                        aria-label={
                          isLiked ? "Remove like" : "Like this profile"
                        }
                        aria-pressed={isLiked}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${FOCUS_RING} ${
                          isLiked
                            ? "border-[#4CAF7A] bg-[#4CAF7A] text-white"
                            : "border-[#4CAF7A]/50 bg-[#EAF6EF] text-[#4CAF7A] hover:bg-[#DDF1E5]"
                        }`}
                      >
                        <ThumbsUp
                          className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePass(match)}
                        title="Pass on this profile"
                        aria-label="Pass on this profile"
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E5645A]/50 bg-[#FDECEA] text-[#E5645A] transition hover:bg-[#FBE0DD] ${FOCUS_RING}`}
                      >
                        <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleBookmark(match)}
                        title={isSaved ? "Remove bookmark" : "Save profile"}
                        aria-label={
                          isSaved ? "Remove bookmark" : "Save profile"
                        }
                        aria-pressed={isSaved}
                        disabled={pendingBookmark === match.id}
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition disabled:opacity-60 ${FOCUS_RING} ${
                          isSaved
                            ? "border-[#9A6A1E] bg-[#9A6A1E] text-white"
                            : "border-[#9A6A1E]/50 bg-[#F7F1E7] text-[#9A6A1E] hover:bg-[#F1E4CC]"
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      <div className="flex items-start gap-4 rounded-[14px] bg-[#F4ECDF] p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#9A6A1E]/10">
          <ShieldCheck
            className="h-6 w-6 text-[#9A6A1E]"
            aria-hidden="true"
          />
        </span>
        <div>
          <h2 className="text-base font-bold text-[#1E1610]">
            A Community Built on Trust
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[#6B5D4F]">
            Every member on Ma&apos;aak completes identity and age verification
            before connecting with others.
          </p>
        </div>
      </div>
    </div>
  );
}
