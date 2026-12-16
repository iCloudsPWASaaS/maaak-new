"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { WatermarkedPhoto } from "@/components/SecurityProtectionLayer";
import {
  bookmarkMember,
  buildProfileHref,
  discoverConfig,
  dislikeMember,
  fetchMembers,
  likeMember,
  type DiscoverMember,
} from "./discover-data";

type LoadState = "loading" | "ready" | "error";

export default function DiscoverPage() {
  const [members, setMembers] = useState<DiscoverMember[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pending, setPending] = useState<Record<string, string | undefined>>({});
  const [fadingIds, setFadingIds] = useState<Record<string, boolean>>({});
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (nextPage: number, append: boolean) => {
    if (append) setLoadingMore(true);
    else setState("loading");
    try {
      const data = await fetchMembers({ page: nextPage, limit: discoverConfig.pageSize });
      if (!mounted.current) return;
      setMembers((prev) => {
        if (!append) return data.items;
        const seen = new Set(prev.map((m) => m.id));
        return [...prev, ...data.items.filter((m) => !seen.has(m.id))];
      });
      setPage(data.page);
      setTotalPages(data.totalPages);
      setState("ready");
    } catch {
      if (!mounted.current) return;
      setState("error");
    } finally {
      if (mounted.current) setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void load(1, false);
  }, [load]);

  const hasMore = page < totalPages;
  const isEmpty = state === "ready" && members.length === 0;
  const cards = useMemo(() => members, [members]);

  const setMemberAction = (id: string, action: string | null) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, myAction: action } : m)));
  };

  const runAction = async (member: DiscoverMember, kind: "like" | "dislike" | "bookmark") => {
    const key = `${member.id}:${kind}`;
    if (pending[key]) return;
    const previous = member.myAction;
    setPending((p) => ({ ...p, [key]: kind }));

    if (kind === "dislike") {
      setMemberAction(member.id, "thumbs_down");
      setFadingIds((f) => ({ ...f, [member.id]: true }));
    } else if (kind === "like") {
      setMemberAction(member.id, previous === "thumbs_up" || previous === "like" ? previous : "thumbs_up");
    } else {
      setMemberAction(member.id, previous === "bookmark" ? null : "bookmark");
    }

    try {
      const result =
        kind === "like"
          ? await likeMember(member.id)
          : kind === "bookmark"
            ? await bookmarkMember(member.id)
            : await dislikeMember(member.id);

      if (!mounted.current) return;
      if (kind === "dislike") {
        window.setTimeout(() => {
          if (!mounted.current) return;
          setMembers((prev) => prev.filter((m) => m.id !== member.id));
          setFadingIds((f) => {
            const next = { ...f };
            delete next[member.id];
            return next;
          });
        }, 350);
      } else {
        setMemberAction(member.id, result.action ?? null);
      }
    } catch {
      if (!mounted.current) return;
      setMemberAction(member.id, previous);
      setFadingIds((f) => {
        const next = { ...f };
        delete next[member.id];
        return next;
      });
    } finally {
      if (mounted.current) {
        setPending((p) => {
          const next = { ...p };
          delete next[key];
          return next;
        });
      }
    }
  };

  return (
    <div className="discover-page space-y-6">
      <style jsx global>{`
        .discover-page {
          --bg:#fdf8f2; --banner:#f8f0e4; --banner-line:#f0e5d3; --card:#fff; --line:#efe6da;
          --ink:#16120d; --muted:#5f574c; --gold:#b07d2b; --gold-soft:#f1dfbd; --badge:#fdf3e1;
          --green:#1b7f3a; --red:#e0425c; --red-soft:#f7c9d1; --green-soft:#a9d8b7;
          --shadow:0 1px 2px rgba(60,40,10,.05);
          --serif:var(--font-playfair),"Source Serif 4",Georgia,"Times New Roman",serif;
          --sans:var(--font-inter),Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
          color:var(--ink); font-family:var(--sans); -webkit-font-smoothing:antialiased;
        }
        .discover-page *{ box-sizing:border-box; }
        .discover-page .head{display:flex;align-items:center;gap:16px}
        .discover-page .head .ico{flex:none;width:52px;height:52px;color:var(--gold)}
        .discover-page h1{font:700 40px/1.05 var(--serif);margin:0;letter-spacing:-.01em;color:var(--ink)}
        .discover-page .head p{margin:4px 0 0;font-size:15px;color:var(--muted);line-height:1.35}
        .discover-page .banner{display:flex;align-items:center;gap:16px;background:var(--banner);border:1px solid var(--banner-line);border-radius:40px;padding:16px 28px 16px 30px}
        .discover-page .banner .sl{flex:none;width:34px;height:34px;color:var(--gold)}
        .discover-page .banner .txt{flex:1;min-width:0}
        .discover-page .banner h2{font:700 18px/1.2 var(--serif);margin:0;color:var(--ink)}
        .discover-page .banner p{margin:3px 0 0;font-size:13.5px;color:var(--muted)}
        .discover-page .pill{display:inline-flex;align-items:center;gap:8px;border:1.5px solid var(--gold);color:var(--gold);background:transparent;border-radius:999px;font:600 14.5px/1 var(--sans);padding:14px 22px;cursor:pointer;text-decoration:none;white-space:nowrap;transition:background .15s,color .15s}
        .discover-page .pill:hover{background:var(--gold);color:#fff}
        .discover-page .pill svg{width:16px;height:16px}
        .discover-page .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:30px 32px;list-style:none;margin:0;padding:0}
        .discover-page .card{background:var(--card);border:1px solid var(--line);border-radius:22px;box-shadow:var(--shadow);overflow:hidden;transition:opacity .35s,transform .35s}
        .discover-page .card.gone{opacity:0;transform:scale(.96)}
        .discover-page .photo{position:relative;aspect-ratio:4/3;width:100%;background:var(--line);border-radius:20px 20px 0 0;overflow:hidden}
        .discover-page .photo img,.discover-page .photo .fallback,.discover-page .photo > div{width:100%;height:100%;object-fit:cover;display:block}
        .discover-page .badge{position:absolute;z-index:2;top:11px;left:9px;display:inline-flex;align-items:center;gap:6px;background:var(--badge);color:var(--ink);border:1px solid var(--gold-soft);border-radius:999px;padding:7px 12px 7px 10px;font:700 13px/1 var(--sans)}
        .discover-page .badge svg{width:13px;height:13px;color:var(--gold)}
        .discover-page .meta{padding:14px 15px 0}
        .discover-page .meta strong{display:block;font:700 21px/1.1 var(--serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)}
        .discover-page .meta span{display:block;margin-top:4px;font:500 13px/1.3 var(--sans);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .discover-page .actions{display:flex;align-items:center;gap:8px;padding:13px 14px 14px 15px}
        .discover-page .ib{flex:none;width:33px;height:33px;border-radius:50%;background:transparent;border:1.5px solid;display:grid;place-items:center;cursor:pointer;padding:0;transition:background .15s,transform .1s}
        .discover-page .ib svg{width:16px;height:16px}
        .discover-page .ib:active{transform:scale(.92)}
        .discover-page .ib.like{color:var(--green);border-color:var(--green)}
        .discover-page .ib.dis{color:var(--red);border-color:var(--red)}
        .discover-page .ib.save{color:var(--gold);border-color:var(--gold)}
        .discover-page .ib.like.on{background:var(--green);color:#fff}
        .discover-page .ib.dis.on{background:var(--red);color:#fff}
        .discover-page .ib.save.on{background:var(--gold);color:#fff}
        .discover-page .ib.like:hover{background:var(--green-soft)} .discover-page .ib.dis:hover{background:var(--red-soft)} .discover-page .ib.save:hover{background:var(--gold-soft)}
        .discover-page .prof{margin-left:auto;display:inline-flex;align-items:center;gap:7px;border:1.5px solid var(--ink);color:var(--ink);border-radius:999px;font:600 14px/1 var(--sans);padding:9px 14px;text-decoration:none;transition:background .15s,color .15s;background:transparent}
        .discover-page .prof:hover{background:var(--ink);color:var(--bg)}
        .discover-page .prof svg{width:14px;height:14px}
        .discover-page :where(button,a):focus-visible{outline:3px solid var(--gold);outline-offset:2px}
        .discover-page .sk .photo{background:linear-gradient(90deg,var(--line),var(--banner),var(--line));background-size:200% 100%;animation:discover-sh 1.3s linear infinite}
        .discover-page .sk .bar{background:linear-gradient(90deg,var(--line),var(--banner),var(--line));background-size:200% 100%;animation:discover-sh 1.3s linear infinite;display:block}
        .discover-page .sk .actions{height:61px}
        @keyframes discover-sh{to{background-position:-200% 0}}
        .discover-page .state{text-align:center;padding:56px 16px;color:var(--muted)}
        .discover-page .state h3{font:700 22px/1.2 var(--serif);color:var(--ink);margin:0 0 8px}
        .discover-page .state p{margin:0 0 18px}
        .discover-page .more{display:flex;justify-content:center;margin-top:10px}
        .discover-page .fallback{display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#e6d7c2,#cfb891);color:#6b4a1e;font:700 34px/1 var(--serif)}
        @media (max-width:1000px){.discover-page .grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media (max-width:640px){
          .discover-page h1{font-size:32px}
          .discover-page .banner{flex-wrap:wrap;border-radius:28px;padding:18px}
          .discover-page .banner .txt{flex-basis:calc(100% - 60px)}
          .discover-page .banner .pill{width:100%;justify-content:center}
          .discover-page .grid{grid-template-columns:1fr}
        }
        @media (prefers-reduced-motion:reduce){.discover-page *{animation:none!important;transition:none!important}}
      `}</style>

      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <symbol id="i-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v11H3V10h4zM7 10l4-8a2.5 2.5 0 0 1 2.5 2.7L13 9h6.3a2 2 0 0 1 2 2.3l-1.3 8a2 2 0 0 1-2 1.7H7"/></symbol>
        <symbol id="i-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 14V3h4v11h-4zM17 14l-4 8a2.5 2.5 0 0 1-2.5-2.7L11 15H4.700a2 2 0 0 1-2-2.300l1.300-8A2 2 0 0 1 6 3h11"/></symbol>
        <symbol id="i-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v18l-6-4.500L6 21V3z"/></symbol>
        <symbol id="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></symbol>
        <symbol id="i-spark" viewBox="0 0 24 24" fill="currentColor"><path d="M10 2l1.8 5.200L17 9l-5.200 1.800L10 16l-1.800-5.200L3 9l5.200-1.800L10 2zM18 14l.9 2.600L21.500 17.500l-2.600.9L18 21l-.9-2.600-2.600-.9 2.600-.9L18 14z"/></symbol>
      </svg>

      <header className="head">
        <svg className="ico" viewBox="0 0 52 52" fill="none" stroke="currentColor" aria-hidden="true" width={52} height={52}>
          <circle cx="26" cy="26" r="24" strokeWidth="2.4" />
          <circle cx="26" cy="26" r="17.500" strokeWidth="1.400" opacity=".55" />
          <path d="M33.500 18.500 29 29l-10.500 4.500L23 23l10.500-4.500z" strokeWidth="2.200" strokeLinejoin="round" />
          <circle cx="26" cy="26" r="1.600" fill="currentColor" stroke="none" />
        </svg>
        <div>
          <h1>Discover</h1>
          <p>Meet new members who match your preferences. New profiles are added regularly, so check back often.</p>
        </div>
      </header>

      <section className="banner" aria-label="Feed preferences">
        <svg className="sl" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" aria-hidden="true" width={34} height={34}>
          <path d="M3 9h30M3 18h30M3 27h30" />
          <circle cx="23" cy="9" r="3.600" fill="var(--banner)" />
          <circle cx="12" cy="18" r="3.600" fill="var(--banner)" />
          <circle cx="25" cy="27" r="3.600" fill="var(--banner)" />
        </svg>
        <div className="txt">
          <h2>Showing members based on your preferences</h2>
          <p>Your Discover feed is personalised to match what you&apos;re looking for.</p>
        </div>
        <Link className="pill" href={discoverConfig.preferencesHref}>
          Update My Preferences <svg aria-hidden="true"><use href="#i-arrow" /></svg>
        </Link>
      </section>

      {state === "loading" && (
        <ul className="grid" aria-label="Loading profiles" aria-busy="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <li className="card sk" aria-hidden="true" key={i}>
              <div className="photo" />
              <div className="meta">
                <span className="bar" style={{ height: 20, width: "60%", borderRadius: 6 }} />
                <span className="bar" style={{ height: 12, width: "40%", borderRadius: 6, marginTop: 8 }} />
              </div>
              <div className="actions"><span className="bar" style={{ height: 33, width: "100%", borderRadius: 20 }} /></div>
            </li>
          ))}
        </ul>
      )}

      {state === "error" && (
        <div className="state" id="error">
          <h3>We couldn&apos;t load your feed</h3>
          <p>Check your connection and try again.</p>
          <button className="pill" type="button" onClick={() => void load(1, false)}>Try again</button>
        </div>
      )}

      {isEmpty && (
        <div className="state" id="empty">
          <h3>No new matches right now</h3>
          <p>Check back soon, or widen your preferences to see more members.</p>
          <Link className="pill" href={discoverConfig.preferencesHref}>Update My Preferences <svg aria-hidden="true"><use href="#i-arrow" /></svg></Link>
        </div>
      )}

      {state === "ready" && cards.length > 0 && (
        <>
          <ul className="grid" aria-live="polite">
            {cards.map((member) => (
              <DiscoverCard
                key={member.id}
                member={member}
                fading={Boolean(fadingIds[member.id])}
                pending={pending}
                onAction={runAction}
              />
            ))}
          </ul>
          {hasMore && (
            <div className="more">
              <button className="pill" type="button" onClick={() => void load(page + 1, true)} disabled={loadingMore}>
                {loadingMore ? "Loading..." : "Load more members"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function DiscoverCard({
  member,
  fading,
  pending,
  onAction,
}: {
  member: DiscoverMember;
  fading: boolean;
  pending: Record<string, string | undefined>;
  onAction: (member: DiscoverMember, kind: "like" | "dislike" | "bookmark") => Promise<void>;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const liked = member.myAction === "thumbs_up" || member.myAction === "like";
  const disliked = member.myAction === "thumbs_down";
  const saved = member.myAction === "bookmark";
  const profileHref = member.profileHref || buildProfileHref(member);
  const initials = member.name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "M";
  const photoSrc =
    member.photoUrl ||
    "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80";

  return (
    <li className={`card${fading ? " gone" : ""}`} data-id={member.id}>
      <div className="photo">
        {!imgFailed ? (
          <WatermarkedPhoto
            src={photoSrc}
            alt={`Profile photo of ${member.name}`}
            className="h-full w-full"
            position="top"
            showWatermark={false}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="fallback" aria-label={`Profile photo of ${member.name}`} role="img">
            <span>{initials}</span>
          </div>
        )}
        {member.isNew && (
          <span className="badge">
            <svg aria-hidden="true"><use href="#i-spark" /></svg>
            New
          </span>
        )}
      </div>
      <div className="meta">
        <strong>{member.name}{member.age ? `, ${member.age}` : ""}</strong>
        <span>{member.location}</span>
      </div>
      <div className="actions">
        <button
          className={`ib like${liked ? " on" : ""}`}
          data-act="like"
          aria-pressed={liked}
          aria-label={`Like ${member.name}`}
          type="button"
          disabled={Boolean(pending[`${member.id}:like`]) || fading}
          onClick={() => void onAction(member, "like")}
        >
          <svg aria-hidden="true"><use href="#i-up" /></svg>
        </button>
        <button
          className={`ib dis${disliked ? " on" : ""}`}
          data-act="dis"
          aria-pressed={disliked}
          aria-label={`Dislike ${member.name}`}
          type="button"
          disabled={Boolean(pending[`${member.id}:dislike`]) || fading}
          onClick={() => void onAction(member, "dislike")}
        >
          <svg aria-hidden="true"><use href="#i-down" /></svg>
        </button>
        <button
          className={`ib save${saved ? " on" : ""}`}
          data-act="save"
          aria-pressed={saved}
          aria-label={`Bookmark ${member.name}`}
          type="button"
          disabled={Boolean(pending[`${member.id}:bookmark`]) || fading}
          onClick={() => void onAction(member, "bookmark")}
        >
          <svg aria-hidden="true"><use href="#i-mark" /></svg>
        </button>
        <Link className="prof" href={profileHref} aria-label={`View ${member.name}'s profile`}>
          Profile <svg aria-hidden="true"><use href="#i-arrow" /></svg>
        </Link>
      </div>
    </li>
  );
}
