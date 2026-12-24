"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Clock3, Loader2, MapPin, X } from "lucide-react";
import { PlaceSuggestion } from "@/app/api/places/route";
import {
  clearRecentPlaces,
  readRecentPlaces,
  rememberRecentPlace,
  RECENT_PLACES_EVENT,
  type RecentPlace,
} from "@/lib/recentPlaces";

const FONT =
  "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

export interface PlaceAutocompleteProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onSelectCoords?: (coords: { lat: number; lon: number; name: string } | null) => void;
  icon: React.ReactNode;
  labelStyle?: React.CSSProperties;
  inputBoxStyle?: React.CSSProperties;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  onMobileActivate?: () => void;
}

export function PlaceAutocompleteInput({
  label,
  placeholder,
  value,
  onChange,
  onSelectCoords,
  icon,
  labelStyle,
  inputBoxStyle,
  className = "",
  required = false,
  disabled = false,
  onMobileActivate,
}: PlaceAutocompleteProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 640px)");
    const sync = () => setIsMobile(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [recentPlaces, setRecentPlaces] = useState<RecentPlace[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const showingRecents = value.trim().length < 2;
  const visibleItems = showingRecents ? recentPlaces : suggestions;

  const containerRef = useRef<HTMLDivElement>(null);
  const inputBoxRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeFetchAbortRef = useRef<AbortController | null>(null);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const menuOpen =
    isOpen && (showingRecents ? recentPlaces.length > 0 : value.trim().length >= 2);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (containerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) {
      setMenuStyle(null);
      setMobileMenu(false);
      return;
    }

    const updatePosition = () => {
      const anchor = inputBoxRef.current;
      if (!anchor) return;

      const mobile = window.innerWidth <= 640;
      setMobileMenu(mobile);

      if (mobile) {
        const viewport = window.visualViewport;
        const viewTop = viewport?.offsetTop ?? 0;
        const viewHeight = viewport?.height ?? window.innerHeight;
        const viewBottom = viewTop + viewHeight;
        const rect = anchor.getBoundingClientRect();
        const top = Math.min(Math.max(rect.bottom + 4, viewTop), viewBottom - 140);
        const sheetHeight = Math.max(160, viewBottom - top);
        setMenuStyle({
          position: "fixed",
          left: 0,
          width: "100%",
          top,
          height: sheetHeight,
          maxHeight: sheetHeight,
          zIndex: 400,
        });
        return;
      }

      const rect = anchor.getBoundingClientRect();
      const width = Math.min(Math.max(rect.width, 280), window.innerWidth - 24);
      const left = Math.min(Math.max(12, rect.left), window.innerWidth - width - 12);
      const spaceBelow = window.innerHeight - rect.bottom - 16;
      const spaceAbove = rect.top - 16;
      const openUp = spaceBelow < 220 && spaceAbove > spaceBelow;
      const available = openUp ? spaceAbove : spaceBelow;
      setMenuStyle({
        position: "fixed",
        left,
        width,
        top: openUp ? undefined : rect.bottom + 8,
        bottom: openUp ? window.innerHeight - rect.top + 8 : undefined,
        maxHeight: Math.max(180, Math.min(340, available - 8)),
        zIndex: 400,
      });
    };

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    window.visualViewport?.addEventListener("resize", updatePosition);
    window.visualViewport?.addEventListener("scroll", updatePosition);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      window.visualViewport?.removeEventListener("resize", updatePosition);
      window.visualViewport?.removeEventListener("scroll", updatePosition);
    };
  }, [menuOpen, recentPlaces.length, suggestions.length, value]);

  useEffect(() => {
    if (!menuOpen || window.innerWidth > 640) return;
    const anchor = inputBoxRef.current;
    if (!anchor) return;
    const field = containerRef.current ?? anchor;
    const rect = field.getBoundingClientRect();
    const targetTop = 116;
    if (rect.top > targetTop + 12 || rect.top < 108) {
      window.scrollBy({ top: rect.top - targetTop, behavior: "smooth" });
    }
  }, [menuOpen]);

  // Fetch suggestions with debouncing
  useEffect(() => {
    const trimmed = value.trim();

    if (trimmed.length < 2 || !isOpen) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    if (activeFetchAbortRef.current) {
      activeFetchAbortRef.current.abort();
    }

    const controller = new AbortController();
    activeFetchAbortRef.current = controller;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/places?q=${encodeURIComponent(trimmed)}`,
          {
            signal: controller.signal,
          }
        );
        if (!res.ok) {
          throw new Error("Failed to fetch places");
        }
        const data = await res.json();
        const results: PlaceSuggestion[] = Array.isArray(data?.suggestions)
          ? data.suggestions
          : [];

        setSuggestions(results);
        setHighlightedIndex(-1);
      } catch (err: unknown) {
        if (!(err instanceof Error && err.name === "AbortError")) {
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, isOpen]);

  const refreshRecents = useCallback(() => {
    setRecentPlaces(readRecentPlaces());
  }, []);

  useEffect(() => {
    refreshRecents();
    window.addEventListener(RECENT_PLACES_EVENT, refreshRecents);
    window.addEventListener("storage", refreshRecents);
    return () => {
      window.removeEventListener(RECENT_PLACES_EVENT, refreshRecents);
      window.removeEventListener("storage", refreshRecents);
    };
  }, [refreshRecents]);

  const handleSelect = useCallback(
    (item: PlaceSuggestion | RecentPlace) => {
      const selectedValue = item.fullAddress || item.name;
      onChange(selectedValue);
      if (typeof item.lat === "number" && typeof item.lon === "number") {
        onSelectCoords?.({
          lat: item.lat,
          lon: item.lon,
          name: item.name,
        });
      } else {
        onSelectCoords?.(null);
      }
      rememberRecentPlace({
        name: item.name,
        subtitle: "subtitle" in item ? item.subtitle || "" : "",
        fullAddress: selectedValue,
        lat: typeof item.lat === "number" ? item.lat : null,
        lon: typeof item.lon === "number" ? item.lon : null,
      });
      refreshRecents();
      setIsOpen(false);
      setSuggestions([]);
    },
    [onChange, onSelectCoords, refreshRecents]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || visibleItems.length === 0) {
      if (e.key === "ArrowDown" && visibleItems.length > 0) {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < visibleItems.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : visibleItems.length - 1
      );
    } else if (e.key === "Enter") {
      if (highlightedIndex >= 0 && highlightedIndex < visibleItems.length) {
        e.preventDefault();
        handleSelect(visibleItems[highlightedIndex]);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    onSelectCoords?.(null);
    setSuggestions([]);
    refreshRecents();
    setIsOpen(readRecentPlaces().length > 0);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      <label style={{ display: "block" }}>
        <span
          className="text-[12px] lg:text-[13px] xxl:text-[17px]"
          style={labelStyle}
        >
          {label}
        </span>
        <div ref={inputBoxRef} style={{ position: "relative" }}>
          {/* Leading Icon */}
          <div
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              pointerEvents: "none",
              display: "flex",
              alignItems: "center",
              zIndex: 1,
            }}
          >
            {icon}
          </div>

          {/* Text Input */}
          <input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setIsOpen(true);
            }}
            onMouseDown={(event) => {
              window.dispatchEvent(new Event("taxiscanner:close-nav"));
              if (isMobile && onMobileActivate) {
                event.preventDefault();
                onMobileActivate();
                return;
              }
              refreshRecents();
              if (value.trim().length >= 2 || readRecentPlaces().length > 0) {
                setIsOpen(true);
              }
            }}
            onFocus={() => {
              window.dispatchEvent(new Event("taxiscanner:close-nav"));
              if (isMobile && onMobileActivate) {
                onMobileActivate();
                inputRef.current?.blur();
                return;
              }
              refreshRecents();
              if (value.trim().length >= 2 || readRecentPlaces().length > 0) {
                setIsOpen(true);
              }
            }}
            onKeyDown={handleKeyDown}
            style={{
              ...inputBoxStyle,
              paddingRight: value ? "36px" : "14px",
            }}
            className={`text-[11px] lg:text-[13px] xxl:text-[16px] placeholder:text-[#94A3B8] ${className}`}
            required={required}
            disabled={disabled}
            readOnly={Boolean(isMobile && onMobileActivate)}
            autoComplete="off"
          />

          {/* Trailing Loader or Clear button */}
          <div
            style={{
              position: "absolute",
              right: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              zIndex: 2,
            }}
          >
            {loading && (
              <Loader2
                size={16}
                className="animate-spin text-[#197DF1]"
              />
            )}
            {!loading && value && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: "2px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#94A3B8",
                }}
                title="Clear"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>
      </label>

      {/* Recent searches, then live place suggestions */}
      {menuOpen && menuStyle && typeof document !== "undefined" && createPortal(
        <div
          ref={menuRef}
          role="listbox"
          style={{
            ...menuStyle,
            background: "#FFFFFF",
            borderRadius: mobileMenu ? "0" : "14px",
            boxShadow: mobileMenu
              ? "0 -1px 0 #E5E7EB"
              : "0 18px 40px -12px rgba(15, 23, 42, 0.28), 0 6px 16px -8px rgba(15, 23, 42, 0.16)",
            border: mobileMenu ? "none" : "1px solid #E2E8F0",
            overflowY: "auto",
            WebkitOverflowScrolling: "touch",
            padding: mobileMenu ? "0" : "8px 0",
            fontFamily: FONT,
          }}
        >
          {showingRecents ? (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: mobileMenu ? "12px 20px 8px" : "6px 16px 8px",
                }}
              >
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "0.04em",
                    color: "#64748B",
                    textTransform: "uppercase",
                  }}
                >
                  Recent searches
                </span>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    clearRecentPlaces();
                    setRecentPlaces([]);
                    setIsOpen(false);
                  }}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#197DF1",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  Clear
                </button>
              </div>
              {recentPlaces.map((item, index) => {
                const isHighlighted = index === highlightedIndex;
                return (
                  <div
                    key={`${item.fullAddress}-${item.savedAt}`}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handleSelect(item);
                    }}
                    style={{
                      padding: mobileMenu ? "14px 20px" : "11px 16px",
                      cursor: "pointer",
                      background: isHighlighted ? "#F0F7FF" : "transparent",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: mobileMenu ? "14px" : "12px",
                      borderBottom: mobileMenu ? "1px solid #F1F5F9" : "none",
                    }}
                  >
                    <div
                      style={{
                        marginTop: "2px",
                        flexShrink: 0,
                        width: mobileMenu ? "22px" : "28px",
                        height: mobileMenu ? "22px" : "28px",
                        borderRadius: mobileMenu ? "0" : "8px",
                        background: mobileMenu ? "transparent" : isHighlighted ? "#E0F0FE" : "#F1F5F9",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Clock3
                        size={mobileMenu ? 18 : 14}
                        color={isHighlighted ? "#197DF1" : "#64748B"}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: mobileMenu ? "16px" : "14px",
                          lineHeight: "135%",
                          color: "#0F172A",
                          overflow: mobileMenu ? "hidden" : undefined,
                          textOverflow: mobileMenu ? "ellipsis" : undefined,
                          whiteSpace: mobileMenu ? "nowrap" : undefined,
                          overflowWrap: mobileMenu ? undefined : "anywhere",
                        }}
                      >
                        {item.name}
                      </div>
                      {(item.subtitle || item.fullAddress) !== item.name && (
                        <div
                          style={{
                            fontWeight: 400,
                            fontSize: mobileMenu ? "13.5px" : "12.5px",
                            lineHeight: "140%",
                            color: "#64748B",
                            marginTop: "3px",
                            overflow: mobileMenu ? "hidden" : undefined,
                            textOverflow: mobileMenu ? "ellipsis" : undefined,
                            whiteSpace: mobileMenu ? "nowrap" : undefined,
                            overflowWrap: mobileMenu ? undefined : "anywhere",
                          }}
                        >
                          {item.subtitle || item.fullAddress}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          ) : suggestions.length > 0 ? (
            suggestions.map((item, index) => {
              const isHighlighted = index === highlightedIndex;
              return (
                <div
                  key={`${item.fullAddress}-${index}`}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleSelect(item);
                  }}
                  style={{
                    padding: mobileMenu ? "14px 20px" : "11px 16px",
                    cursor: "pointer",
                    background: isHighlighted ? "#F0F7FF" : "transparent",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: mobileMenu ? "14px" : "12px",
                    borderBottom: mobileMenu ? "1px solid #F1F5F9" : "none",
                    transition: "background 0.15s ease",
                  }}
                >
                  <div
                    style={{
                      marginTop: "2px",
                      flexShrink: 0,
                      width: mobileMenu ? "22px" : "28px",
                      height: mobileMenu ? "22px" : "28px",
                      borderRadius: mobileMenu ? "0" : "8px",
                      background: mobileMenu ? "transparent" : isHighlighted ? "#E0F0FE" : "#F1F5F9",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <MapPin
                      size={mobileMenu ? 18 : 14}
                      color={isHighlighted ? "#197DF1" : "#64748B"}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: mobileMenu ? "16px" : "14px",
                        lineHeight: "135%",
                        color: "#0F172A",
                        overflow: mobileMenu ? "hidden" : undefined,
                        textOverflow: mobileMenu ? "ellipsis" : undefined,
                        whiteSpace: mobileMenu ? "nowrap" : undefined,
                        overflowWrap: mobileMenu ? undefined : "anywhere",
                      }}
                    >
                      {item.name}
                    </div>
                    {item.subtitle && (
                      <div
                        style={{
                          fontWeight: 400,
                          fontSize: mobileMenu ? "13.5px" : "12.5px",
                          lineHeight: "140%",
                          color: "#64748B",
                          marginTop: "3px",
                          overflow: mobileMenu ? "hidden" : undefined,
                          textOverflow: mobileMenu ? "ellipsis" : undefined,
                          whiteSpace: mobileMenu ? "nowrap" : undefined,
                          overflowWrap: mobileMenu ? undefined : "anywhere",
                        }}
                      >
                        {item.subtitle}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          ) : !loading ? (
            <div
              style={{
                padding: "14px 18px",
                textAlign: "center",
                color: "#94A3B8",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              No matching places found.
            </div>
          ) : (
            <div
              style={{
                padding: "14px 18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                color: "#64748B",
                fontSize: "13px",
                fontWeight: 500,
              }}
            >
              <Loader2 size={15} className="animate-spin text-[#197DF1]" />
              Searching locations...
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  );
}
