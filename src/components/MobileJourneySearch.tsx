"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  BedDouble,
  Clock3,
  Loader2,
  MapPin,
  Plane,
  TrainFront,
  X,
} from "lucide-react";
import { PlaceSuggestion } from "@/app/api/places/route";
import {
  readRecentPlaces,
  rememberRecentPlace,
  RECENT_PLACES_EVENT,
  type RecentPlace,
} from "@/lib/recentPlaces";

const FONT =
  "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

type Field = "pickup" | "dropoff";

type JourneyPlace = {
  name: string;
  subtitle: string;
  fullAddress: string;
  lat: number | null;
  lon: number | null;
  kind?: string | null;
  recent?: boolean;
};

export function MobileJourneySearch({
  open,
  activeField,
  pickup,
  dropoff,
  disabled = false,
  onActiveFieldChange,
  onPickupChange,
  onDropoffChange,
  onPickupCoords,
  onDropoffCoords,
  onClose,
}: {
  open: boolean;
  activeField: Field;
  pickup: string;
  dropoff: string;
  disabled?: boolean;
  onActiveFieldChange: (field: Field) => void;
  onPickupChange: (value: string) => void;
  onDropoffChange: (value: string) => void;
  onPickupCoords: (coords: { lat: number; lon: number; name: string } | null) => void;
  onDropoffCoords: (coords: { lat: number; lon: number; name: string } | null) => void;
  onClose: () => void;
}) {
  const pickupRef = useRef<HTMLInputElement>(null);
  const dropoffRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [recentPlaces, setRecentPlaces] = useState<RecentPlace[]>([]);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewport, setViewport] = useState({ top: 0, left: 0, width: 0, height: 0 });

  const query = (activeField === "pickup" ? pickup : dropoff).trim();
  const showingRecents = query.length < 2;

  const items: JourneyPlace[] = useMemo(() => {
    if (showingRecents) {
      return recentPlaces.map((place) => ({ ...place, recent: true }));
    }
    return suggestions.map((place) => ({
      name: place.name,
      subtitle: place.subtitle,
      fullAddress: place.fullAddress,
      lat: place.lat,
      lon: place.lon,
      kind: place.kind,
    }));
  }, [recentPlaces, showingRecents, suggestions]);

  useEffect(() => {
    if (!open) return;

    const refresh = () => setRecentPlaces(readRecentPlaces());
    refresh();
    window.addEventListener(RECENT_PLACES_EVENT, refresh);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const syncViewport = () => {
      const view = window.visualViewport;
      setViewport({
        top: view?.offsetTop ?? 0,
        left: view?.offsetLeft ?? 0,
        width: view?.width ?? window.innerWidth,
        height: view?.height ?? window.innerHeight,
      });
    };
    syncViewport();
    window.visualViewport?.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener(RECENT_PLACES_EVENT, refresh);
      window.visualViewport?.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const input = activeField === "pickup" ? pickupRef.current : dropoffRef.current;
    const timer = window.setTimeout(() => input?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open, activeField]);

  useEffect(() => {
    if (!open || showingRecents) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    let active = true;
    setLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/places?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Failed to fetch places");
        const data = await response.json();
        if (!active) return;
        setSuggestions(Array.isArray(data?.suggestions) ? data.suggestions : []);
      } catch (error: unknown) {
        if (!active) return;
        if (!(error instanceof Error && error.name === "AbortError")) {
          setSuggestions([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 220);

    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, showingRecents]);

  if (!open || typeof document === "undefined") return null;

  const setFieldValue = (field: Field, value: string) => {
    if (field === "pickup") {
      onPickupChange(value);
      if (!value) onPickupCoords(null);
    } else {
      onDropoffChange(value);
      if (!value) onDropoffCoords(null);
    }
  };

  const selectPlace = (place: JourneyPlace) => {
    const selectedValue = place.fullAddress || place.name;
    const coords =
      typeof place.lat === "number" && typeof place.lon === "number"
        ? { lat: place.lat, lon: place.lon, name: place.name }
        : null;

    if (activeField === "pickup") {
      onPickupChange(selectedValue);
      onPickupCoords(coords);
    } else {
      onDropoffChange(selectedValue);
      onDropoffCoords(coords);
    }

    rememberRecentPlace({
      name: place.name,
      subtitle: place.subtitle || "",
      fullAddress: selectedValue,
      lat: place.lat,
      lon: place.lon,
    });

    const nextPickup = activeField === "pickup" ? selectedValue : pickup;
    const nextDropoff = activeField === "dropoff" ? selectedValue : dropoff;
    if (activeField === "pickup" && !nextDropoff.trim()) {
      onActiveFieldChange("dropoff");
      return;
    }
    if (activeField === "dropoff" && !nextPickup.trim()) {
      onActiveFieldChange("pickup");
      return;
    }
    onClose();
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose journey locations"
      style={{
        position: "fixed",
        left: viewport.left,
        top: viewport.top,
        width: viewport.width || "100%",
        maxWidth: "100%",
        height: viewport.height || "100dvh",
        zIndex: 90,
        background: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        boxSizing: "border-box",
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          width: "100%",
          minWidth: 0,
          boxSizing: "border-box",
          padding: "10px 12px 8px",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          style={{
            width: "40px",
            height: "40px",
            flexShrink: 0,
            border: "none",
            background: "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#0F172A",
          }}
        >
          <ArrowLeft size={22} />
        </button>
        <div
          style={{
            flex: 1,
            minWidth: 0,
            maxWidth: "100%",
            border: "2px solid #111111",
            borderRadius: "16px",
            padding: "4px 8px 4px 12px",
            background: "#FFFFFF",
            position: "relative",
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "20px",
              top: "28px",
              bottom: "28px",
              width: "2px",
              background: "#D1D5DB",
            }}
          />
          <FieldRow
            inputRef={pickupRef}
            active={activeField === "pickup"}
            value={pickup}
            placeholder="Pickup location"
            disabled={disabled}
            marker="pickup"
            onFocus={() => onActiveFieldChange("pickup")}
            onChange={(value) => setFieldValue("pickup", value)}
            onClear={() => setFieldValue("pickup", "")}
          />
          <div style={{ height: "1px", background: "#E5E7EB", marginLeft: "28px" }} />
          <FieldRow
            inputRef={dropoffRef}
            active={activeField === "dropoff"}
            value={dropoff}
            placeholder="Where to?"
            disabled={disabled}
            marker="dropoff"
            onFocus={() => onActiveFieldChange("dropoff")}
            onChange={(value) => setFieldValue("dropoff", value)}
            onClear={() => setFieldValue("dropoff", "")}
          />
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, width: "100%", overflowX: "hidden", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
        {showingRecents && items.length === 0 ? (
          <p style={emptyStyle}>Recent searches will appear here.</p>
        ) : null}

        {!showingRecents && loading ? (
          <div style={statusStyle}>
            <Loader2 size={16} className="animate-spin text-[#197DF1]" />
            Searching locations...
          </div>
        ) : null}

        {!showingRecents && !loading && items.length === 0 ? (
          <p style={emptyStyle}>No matching places found.</p>
        ) : null}

        {items.map((item, index) => (
          <button
            key={`${item.fullAddress}-${index}`}
            type="button"
            onPointerDown={(event) => {
              event.preventDefault();
              selectPlace(item);
            }}
            style={{
              width: "100%",
              maxWidth: "100%",
              minWidth: 0,
              border: "none",
              borderBottom: "1px solid #F1F5F9",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "flex-start",
              gap: "14px",
              padding: "14px 16px",
              textAlign: "left",
              boxSizing: "border-box",
              overflow: "hidden",
            }}
          >
            <span style={{ marginTop: "2px", color: "#4B5563", flexShrink: 0 }}>
              <PlaceIcon item={item} />
            </span>
            <span style={{ minWidth: 0, flex: 1 }}>
              <span
                style={{
                  display: "block",
                  fontWeight: 700,
                  fontSize: "16px",
                  lineHeight: "135%",
                  color: "#111111",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.name}
              </span>
              {(item.subtitle || item.fullAddress) !== item.name ? (
                <span
                  style={{
                    display: "block",
                    marginTop: "3px",
                    fontWeight: 400,
                    fontSize: "13.5px",
                    lineHeight: "140%",
                    color: "#6B7280",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.subtitle || item.fullAddress}
                </span>
              ) : null}
            </span>
          </button>
        ))}
      </div>
    </div>,
    document.body
  );
}

function FieldRow({
  inputRef,
  active,
  value,
  placeholder,
  disabled,
  marker,
  onFocus,
  onChange,
  onClear,
}: {
  inputRef: RefObject<HTMLInputElement>;
  active: boolean;
  value: string;
  placeholder: string;
  disabled: boolean;
  marker: "pickup" | "dropoff";
  onFocus: () => void;
  onChange: (value: string) => void;
  onClear: () => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", minHeight: "46px", width: "100%", minWidth: 0, overflow: "hidden" }}>
      <span
        aria-hidden="true"
        style={{
          width: "18px",
          display: "flex",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            width: marker === "pickup" ? "10px" : "10px",
            height: "10px",
            borderRadius: marker === "pickup" ? "50%" : "2px",
            background: "#111111",
            display: "block",
          }}
        />
      </span>
      <input
        ref={inputRef}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        onFocus={onFocus}
        onChange={(event) => onChange(event.target.value)}
        style={{
          flex: 1,
          width: "100%",
          minWidth: 0,
          maxWidth: "100%",
          border: "none",
          outline: "none",
          background: "transparent",
          fontFamily: FONT,
          fontSize: "16px",
          fontWeight: active ? 600 : 500,
          color: "#111111",
          height: "42px",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      />
      {value ? (
        <button
          type="button"
          aria-label={`Clear ${marker}`}
          onClick={onClear}
          style={{
            width: "28px",
            height: "28px",
            border: "none",
            borderRadius: "50%",
            background: "#F3F4F6",
            color: "#4B5563",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <X size={14} />
        </button>
      ) : null}
    </div>
  );
}

function PlaceIcon({ item }: { item: JourneyPlace }) {
  if (item.recent) return <Clock3 size={18} />;
  const text = `${item.kind || ""} ${item.name} ${item.subtitle}`.toLowerCase();
  if (/station|railway|rail|halt/.test(text)) return <TrainFront size={18} />;
  if (/airport|aerodrome/.test(text)) return <Plane size={18} />;
  if (/hotel|motel|hostel|guest_house|lodging/.test(text)) return <BedDouble size={18} />;
  return <MapPin size={18} />;
}

const emptyStyle: CSSProperties = {
  margin: 0,
  padding: "22px 20px",
  color: "#6B7280",
  fontSize: "14px",
  fontWeight: 500,
};

const statusStyle: CSSProperties = {
  padding: "22px 20px",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  color: "#64748B",
  fontSize: "14px",
  fontWeight: 500,
};
