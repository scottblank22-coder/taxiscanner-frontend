export type RecentPlace = {
  name: string;
  subtitle: string;
  fullAddress: string;
  lat: number | null;
  lon: number | null;
  savedAt: number;
};

export const RECENT_PLACES_EVENT = "taxiscanner:recent-places-changed";

const LEGACY_STORAGE_KEY = "taxiscanner:recent-places";
const GUEST_STORAGE_KEY = "taxiscanner:recent-places:guest";
const MAX_RECENTS = 8;

type RecentOwner = "unknown" | "guest" | `user:${number}`;
type PendingPlace = Omit<RecentPlace, "savedAt"> & { savedAt?: number };

let owner: RecentOwner = "unknown";
const pendingPlaces: PendingPlace[] = [];

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function notifyRecentPlacesChanged() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(RECENT_PLACES_EVENT));
}

function migrateLegacyGuestCache() {
  if (!canUseStorage()) return;

  try {
    const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacy) return;
    if (!window.localStorage.getItem(GUEST_STORAGE_KEY)) {
      window.localStorage.setItem(GUEST_STORAGE_KEY, legacy);
    }
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    /* ignore storage failures */
  }
}

function storageKey(): string | null {
  if (owner === "unknown") return null;
  if (owner === "guest") return GUEST_STORAGE_KEY;
  return `taxiscanner:recent-places:${owner}`;
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function parsePlaces(raw: string | null): RecentPlace[] {
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item): item is RecentPlace => {
        if (!item || typeof item !== "object") return false;
        const place = item as RecentPlace;
        return typeof place.fullAddress === "string" && place.fullAddress.trim().length > 1;
      })
      .slice(0, MAX_RECENTS);
  } catch {
    return [];
  }
}

function writePlaces(key: string, places: RecentPlace[]) {
  window.localStorage.setItem(key, JSON.stringify(places.slice(0, MAX_RECENTS)));
}

export function setRecentSearchOwner(userId: number | null | "pending") {
  const nextOwner: RecentOwner =
    userId === "pending" ? "unknown" : userId == null ? "guest" : `user:${userId}`;

  if (nextOwner === owner) return;

  owner = nextOwner;
  migrateLegacyGuestCache();

  if (owner !== "unknown" && pendingPlaces.length > 0) {
    const queued = pendingPlaces.splice(0, pendingPlaces.length);
    queued.forEach((place) => rememberRecentPlace(place));
  }

  notifyRecentPlacesChanged();
}

export function readRecentPlaces(): RecentPlace[] {
  if (!canUseStorage()) return [];

  migrateLegacyGuestCache();
  const key = storageKey();
  if (!key) return [];

  try {
    return parsePlaces(window.localStorage.getItem(key));
  } catch {
    return [];
  }
}

export function rememberRecentPlace(place: PendingPlace): RecentPlace[] {
  if (!canUseStorage()) return [];

  if (owner === "unknown") {
    pendingPlaces.push(place);
    return [];
  }

  const key = storageKey();
  if (!key) return [];

  const fullAddress = place.fullAddress.trim();
  const name = place.name.trim() || fullAddress;
  if (fullAddress.length < 2) return readRecentPlaces();

  const nextPlace: RecentPlace = {
    name,
    subtitle: place.subtitle.trim(),
    fullAddress,
    lat: typeof place.lat === "number" && Number.isFinite(place.lat) ? place.lat : null,
    lon: typeof place.lon === "number" && Number.isFinite(place.lon) ? place.lon : null,
    savedAt: place.savedAt ?? Date.now(),
  };

  const placeKey = normalizeKey(nextPlace.fullAddress);
  const previous = readRecentPlaces();
  const prior = previous.find(
    (item) => normalizeKey(item.fullAddress) === placeKey || normalizeKey(item.name) === normalizeKey(name)
  );
  if (prior) {
    if (nextPlace.lat === null && prior.lat !== null) nextPlace.lat = prior.lat;
    if (nextPlace.lon === null && prior.lon !== null) nextPlace.lon = prior.lon;
    if (!nextPlace.subtitle && prior.subtitle) nextPlace.subtitle = prior.subtitle;
  }
  const existing = previous.filter(
    (item) => normalizeKey(item.fullAddress) !== placeKey && normalizeKey(item.name) !== normalizeKey(name)
  );
  const next = [nextPlace, ...existing].slice(0, MAX_RECENTS);

  try {
    writePlaces(key, next);
  } catch {
    return readRecentPlaces();
  }

  notifyRecentPlacesChanged();
  return next;
}

export function clearRecentPlaces(): void {
  if (!canUseStorage()) return;
  const key = storageKey();
  if (!key) return;

  try {
    window.localStorage.removeItem(key);
    notifyRecentPlacesChanged();
  } catch {
    /* ignore storage failures */
  }
}
