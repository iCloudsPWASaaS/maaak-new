export type DiscoverAction = "thumbs_up" | "thumbs_down" | "bookmark" | "like" | "none";

export type DiscoverMember = {
  id: string;
  name: string;
  age: number | null;
  location: string;
  photoUrl: string | null;
  photoWatermark: string;
  isNew: boolean;
  badges: string[];
  myAction: string | null;
  profileHref: string;
  joinedAt: string | null;
};

export type DiscoverPage = {
  items: DiscoverMember[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export const discoverConfig = {
  title: "Discover",
  subtitle: "Newly joined members who meet your preferences and requirements.",
  preferencesLabel: "Update My Preferences →",
  preferencesHref: "/preferences",
  emptyTitle: "No new matches right now, check back soon",
  emptyActionLabel: "Update My Preferences",
  pageSize: 12,
  newWithinDays: 14,
  profileBasePath: "/profiles",
  endpoints: {
    feed: "/api/v1/explore",
    like: (id: string) => `/api/v1/profiles/${id}/like`,
    dislike: (id: string) => `/api/v1/profiles/${id}/dislike`,
  },
} as const;

type RawPhoto = { url?: string | null; watermark?: string | null; is_primary?: boolean | null };
type RawMember = Record<string, unknown> & { photos?: RawPhoto[] | null; compatibility?: Record<string, unknown> | null };

function asString(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}

function buildLocation(raw: RawMember): string {
  const city = asString(raw.city).trim();
  const area = asString(raw.postcode_area).trim();
  if (city && area) return `${city} (${area})`;
  return city || area || "Location private";
}

function buildPhoto(raw: RawMember): { url: string | null; watermark: string } {
  const photos = Array.isArray(raw.photos) ? raw.photos : [];
  const primary = photos.find((p) => p?.is_primary) || photos[0];
  const url = typeof primary?.url === "string" && primary.url.trim() ? primary.url : null;
  const watermark = typeof primary?.watermark === "string" && primary.watermark.trim() ? primary.watermark : "MAAAK VERIFIED";
  return { url, watermark };
}

function isNewMember(raw: RawMember, now = Date.now()): boolean {
  const dateStr = asString(raw.published_at) || asString(raw.created_at);
  if (!dateStr) return false;
  const t = new Date(dateStr).getTime();
  if (!Number.isFinite(t)) return false;
  const days = (now - t) / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= discoverConfig.newWithinDays;
}

export function buildProfileHref(member: Pick<DiscoverMember, "id"> | { id: string }): string {
  return `${discoverConfig.profileBasePath}/${encodeURIComponent(member.id)}`;
}

export function mapMember(raw: RawMember): DiscoverMember {
  const photo = buildPhoto(raw);
  const name = asString(raw.first_name).trim() || "Member";
  const joinedAt = asString(raw.published_at) || asString(raw.created_at) || null;
  const isNew = isNewMember(raw);
  return {
    id: asString(raw.id),
    name,
    age: typeof raw.age === "number" && Number.isFinite(raw.age) ? raw.age : null,
    location: buildLocation(raw),
    photoUrl: photo.url,
    photoWatermark: photo.watermark,
    isNew,
    badges: isNew ? ["new"] : [],
    myAction: (asString(raw.my_action) || null) as string | null,
    profileHref: buildProfileHref({ id: asString(raw.id) }),
    joinedAt,
  };
}

async function parseJson(res: Response) {
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (json && (json.message || json.error)) || "Request failed";
    throw new Error(typeof msg === "string" ? msg : "Request failed");
  }
  return json;
}

export async function fetchMembers(options: {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
} = {}): Promise<DiscoverPage> {
  const page = options.page ?? 1;
  const limit = options.limit ?? discoverConfig.pageSize;
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sortBy: "newest",
  });
  const res = await fetch(`${discoverConfig.endpoints.feed}?${params.toString()}`, {
    method: "GET",
    cache: "no-store",
    signal: options.signal,
  });
  const json = await parseJson(res);
  const rawItems: RawMember[] = Array.isArray(json?.data?.profiles) ? json.data.profiles : [];
  const meta = (json?.meta || {}) as Record<string, unknown>;
  const total = Number(meta.total ?? rawItems.length) || 0;
  const totalPages = Number(meta.totalPages ?? Math.max(1, Math.ceil(total / limit))) || 1;
  return {
    items: rawItems.map(mapMember).filter((m) => m.id),
    page: Number(meta.page ?? page) || page,
    limit: Number(meta.limit ?? limit) || limit,
    total,
    totalPages,
  };
}

export async function likeMember(id: string): Promise<{ action: string | null; removed?: boolean }> {
  const res = await fetch(discoverConfig.endpoints.like(id), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "thumbs_up" }),
  });
  const json = await parseJson(res);
  return { action: "thumbs_up", removed: Boolean(json?.data?.removed) };
}

export async function bookmarkMember(id: string): Promise<{ action: string | null; removed?: boolean }> {
  const res = await fetch(discoverConfig.endpoints.like(id), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "bookmark" }),
  });
  const json = await parseJson(res);
  const removed = Boolean(json?.data?.removed);
  return { action: removed ? null : "bookmark", removed };
}

export async function dislikeMember(id: string): Promise<{ action: string | null }> {
  const res = await fetch(discoverConfig.endpoints.dislike(id), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "thumbs_down" }),
  });
  await parseJson(res);
  return { action: "thumbs_down" };
}
