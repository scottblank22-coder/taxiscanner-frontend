import { NextResponse } from "next/server";
import { geocodeWithPhoton } from "@/lib/photon";

const LIVE_COMPARE_BASE = "https://taxiscanner-backend.vercel.app/api/v1";

function normalizeBase(value: string): string {
  return value.replace(/\/+$/, "");
}

function compareApiBases(): string[] {
  const configured = normalizeBase(
    process.env.COMPARE_API_BASE || LIVE_COMPARE_BASE
  );
  return configured === LIVE_COMPARE_BASE
    ? [configured]
    : [configured, LIVE_COMPARE_BASE];
}

function friendlyCompareError(error: unknown): string {
  const raw = error instanceof Error ? error.message : "Failed to compare prices";
  if (/fetch failed|ECONNREFUSED|ENOTFOUND|network|unavailable/i.test(raw)) {
    return "Could not reach the quote service. Please try again in a moment.";
  }
  return raw;
}

async function postCompare(
  base: string,
  payload: unknown
): Promise<{ upstream: Response; rawText: string }> {
  const upstream = await fetch(`${base}/compare`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "ngrok-skip-browser-warning": "true",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const rawText = await upstream.text().catch(() => "");
  return { upstream, rawText };
}

async function postCompareWithFallback(
  payload: unknown
): Promise<{ upstream: Response; rawText: string; base: string }> {
  let lastError: unknown = null;

  for (const base of compareApiBases()) {
    try {
      const result = await postCompare(base, payload);
      return { ...result, base };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Quote service unavailable");
}

type CompareApiResponse = {
  success?: boolean;
  message?: string;
  error?: string;
  data?: {
    pickup?: {
      query?: string;
      formatted_address?: string;
      coordinates?: { latitude: number; longitude: number };
      city?: string | null;
      postcode?: string | null;
      country?: string | null;
    };
    dropoff?: {
      query?: string;
      formatted_address?: string;
      coordinates?: { latitude: number; longitude: number };
      city?: string | null;
      postcode?: string | null;
      country?: string | null;
    };
    [key: string]: unknown;
  };
  meta?: {
    geocoded?: {
      pickup: boolean;
      dropoff: boolean;
    };
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

function parseJsonSafely(text: string): CompareApiResponse | null {
  try {
    return JSON.parse(text) as CompareApiResponse;
  } catch {
    const jsonStart = text.indexOf("{");
    if (jsonStart !== -1) {
      try {
        return JSON.parse(text.slice(jsonStart)) as CompareApiResponse;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const pickup = typeof body?.pickup === "string" ? body.pickup.trim() : "";
    const dropoff = typeof body?.dropoff === "string" ? body.dropoff.trim() : "";

    if (!pickup || !dropoff) {
      return NextResponse.json(
        { success: false, message: "Pickup and drop-off are required." },
        { status: 400 }
      );
    }

    // 1. Server-side Geocoding using Photon Komoot API for both pickup and drop-off
    const [pickupGeo, dropoffGeo] = await Promise.all([
      geocodeWithPhoton(pickup),
      geocodeWithPhoton(dropoff),
    ]);

    // 2. Build final payload injecting extracted coordinates and resolved location names
    const payload = {
      // Location names (use resolved name from Photon if available, fallback to query)
      pickup: pickupGeo?.name || pickup,
      dropoff: dropoffGeo?.name || dropoff,
      pickup_query: pickup,
      dropoff_query: dropoff,

      // Extracted coordinates mapped correctly: geometry.coordinates is [lon, lat]
      pickup_lat: pickupGeo?.lat ?? null,
      pickup_lon: pickupGeo?.lon ?? null,
      pickup_latitude: pickupGeo?.lat ?? null,
      pickup_longitude: pickupGeo?.lon ?? null,

      dropoff_lat: dropoffGeo?.lat ?? null,
      dropoff_lon: dropoffGeo?.lon ?? null,
      dropoff_latitude: dropoffGeo?.lat ?? null,
      dropoff_longitude: dropoffGeo?.lon ?? null,

      // Location details and formatted addresses
      pickup_name: pickupGeo?.name || pickup,
      dropoff_name: dropoffGeo?.name || dropoff,
      pickup_formatted_address: pickupGeo?.formatted_address || pickup,
      dropoff_formatted_address: dropoffGeo?.formatted_address || dropoff,
      pickup_city: pickupGeo?.city ?? null,
      dropoff_city: dropoffGeo?.city ?? null,
      pickup_postcode: pickupGeo?.postcode ?? null,
      dropoff_postcode: dropoffGeo?.postcode ?? null,

      pickup_coordinates: pickupGeo
        ? { latitude: pickupGeo.lat, longitude: pickupGeo.lon }
        : null,
      dropoff_coordinates: dropoffGeo
        ? { latitude: dropoffGeo.lat, longitude: dropoffGeo.lon }
        : null,
      passengers: typeof body?.passengers === "number" ? body.passengers : 4,
    };

    // 3. Send final payload to backend compare API.
    // If the configured local backend is down, retry the live API.
    const compareResult = await postCompareWithFallback(payload);
    let upstream = compareResult.upstream;
    const rawText = compareResult.rawText;
    const base = compareResult.base;
    let data = parseJsonSafely(rawText);

    // Graceful fallback: if upstream failed with resolved names, retry with original query strings
    if (!upstream.ok || !data?.success) {
      if (payload.pickup !== pickup || payload.dropoff !== dropoff) {
        const fallbackPayload = {
          ...payload,
          pickup,
          dropoff,
        };

        const retry = await postCompare(base, fallbackPayload);
        const retryData = parseJsonSafely(retry.rawText);

        if (retry.upstream.ok && retryData?.success) {
          upstream = retry.upstream;
          data = retryData;
        }
      }
    }

    if (!upstream.ok) {
      return NextResponse.json(
        data ?? {
          success: false,
          message: `Upstream compare failed (${upstream.status})`,
        },
        { status: upstream.status }
      );
    }

    // Enhance response with geocoding info if upstream omitted it
    if (data && typeof data === "object") {
      if (data.data?.pickup && !data.data.pickup.coordinates && pickupGeo) {
        data.data.pickup.coordinates = {
          latitude: pickupGeo.lat,
          longitude: pickupGeo.lon,
        };
      }
      if (data.data?.dropoff && !data.data.dropoff.coordinates && dropoffGeo) {
        data.data.dropoff.coordinates = {
          latitude: dropoffGeo.lat,
          longitude: dropoffGeo.lon,
        };
      }

      if (!data.meta) {
        data.meta = {};
      }
      data.meta.geocoded = {
        pickup: Boolean(pickupGeo),
        dropoff: Boolean(dropoffGeo),
      };
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { success: false, message: friendlyCompareError(error) },
      { status: 500 }
    );
  }
}
