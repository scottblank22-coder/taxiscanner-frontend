"use client";

import { FormEvent, useState, useEffect } from "react";
import Image from "next/image";
import { Check, MapPin, Users, Minus, Plus } from "lucide-react";
import { motion } from "framer-motion";
import { trustItems } from "@/lib/data";
import { Navbar } from "@/components/Navbar";
import { CompareRequest } from "@/lib/compareApi";
import { PlaceAutocompleteInput } from "@/components/PlaceAutocompleteInput";
import { MobileJourneySearch } from "@/components/MobileJourneySearch";
import { rememberRecentPlace, setRecentSearchOwner } from "@/lib/recentPlaces";
import { authClient } from "@/lib/auth-client";

const FONT = "'Noto Sans JP', 'LINE Seed JP', 'Plus Jakarta Sans', system-ui, sans-serif";

function CalendarFilledIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0 }}>
      <rect x="2" y="3.5" width="16" height="14" rx="3" fill="#197DF1" />
      <rect x="5.5" y="1.5" width="1.8" height="3" rx="0.9" fill="#197DF1" stroke="#FFFFFF" strokeWidth="0.8" />
      <rect x="12.7" y="1.5" width="1.8" height="3" rx="0.9" fill="#197DF1" stroke="#FFFFFF" strokeWidth="0.8" />
      <circle cx="6.5" cy="9" r="1.1" fill="#FFFFFF" />
      <circle cx="10" cy="9" r="1.1" fill="#FFFFFF" />
      <circle cx="13.5" cy="9" r="1.1" fill="#FFFFFF" />
      <circle cx="6.5" cy="13" r="1.1" fill="#FFFFFF" />
      <circle cx="10" cy="13" r="1.1" fill="#FFFFFF" />
      <circle cx="13.5" cy="13" r="1.1" fill="#FFFFFF" />
    </svg>
  );
}

function ClockFilledIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" style={{ flexShrink: 0 }}>
      <circle cx="10" cy="10" r="8.5" fill="#197DF1" />
      <path
        d="M10 5.8V10.2L12.8 12.2"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookingCheckbox({
  label,
  checked,
  onClick,
}: {
  label: string;
  checked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: "transparent",
        border: "none",
        padding: 0,
        margin: 0,
        display: "inline-flex",
        alignItems: "center",
        gap: "9px",
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      <div
        style={{
          width: "21px",
          height: "21px",
          borderRadius: "5px",
          background: checked ? "#197DF1" : "#FFFFFF",
          border: checked ? "1.5px solid #197DF1" : "1.5px solid #CAD8E8",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          transition: "all 0.15s ease",
          boxShadow: checked ? "0 2px 6px rgba(25, 125, 241, 0.25)" : "none",
        }}
      >
        {checked && <Check size={14} color="#FFFFFF" strokeWidth={3.2} />}
      </div>
      <span
        style={{
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: "15px",
          lineHeight: "141%",
          color: "rgba(0,0,0,0.85)",
          whiteSpace: "nowrap",
        }}
        className="text-[13px] lg:text-[14px] xxl:text-[16px]"
      >
        {label}
      </span>
    </button>
  );
}

function PassengerCounter({
  value,
  onChange,
  disabled = false,
  labelStyle,
}: {
  value: number;
  onChange: (val: number) => void;
  disabled?: boolean;
  labelStyle: React.CSSProperties;
}) {
  const [inputValue, setInputValue] = useState<string>(String(value || 4));

  useEffect(() => {
    setInputValue(String(value || 4));
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digitsOnly = raw.replace(/[^0-9]/g, "");

    if (!digitsOnly) {
      setInputValue("");
      return;
    }

    // Maximum digit to enter is 8 (clamped 1 to 8)
    const lastDigit = parseInt(digitsOnly.slice(-1), 10);
    let clamped = lastDigit;
    if (clamped > 8) clamped = 8;
    if (clamped < 1) clamped = 1;

    setInputValue(String(clamped));
    onChange(clamped);
  };

  const handleBlur = () => {
    if (!inputValue || parseInt(inputValue, 10) < 1) {
      setInputValue("4");
      onChange(4);
    } else {
      const num = parseInt(inputValue, 10);
      const clamped = Math.min(8, Math.max(1, num));
      setInputValue(String(clamped));
      onChange(clamped);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      handleIncrement();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      handleDecrement();
    }
  };

  const handleDecrement = () => {
    if (disabled) return;
    const current = parseInt(inputValue, 10) || 4;
    if (current > 1) {
      const next = current - 1;
      setInputValue(String(next));
      onChange(next);
    }
  };

  const handleIncrement = () => {
    if (disabled) return;
    const current = parseInt(inputValue, 10) || 4;
    if (current < 8) {
      const next = current + 1;
      setInputValue(String(next));
      onChange(next);
    }
  };

  const numValue = parseInt(inputValue, 10) || value;

  return (
    <div style={{ alignSelf: "end" }}>
      <label style={{ display: "block" }}>
        <span
          className="text-[12px] lg:text-[13px] xxl:text-[17px]"
          style={labelStyle}
        >
          PASSENGERS
        </span>
        <div
          style={{
            height: "51px",
            border: "1.5px solid #BED2E8",
            borderRadius: "7px",
            background: "#FFFFFF",
            padding: "0 10px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
            boxSizing: "border-box",
            width: "100%",
            minWidth: "152px",
            transition: "border-color 0.15s ease",
          }}
        >
          {/* Passenger Icon */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
            title="Passengers"
          >
            <Users size={17} color="#197DF1" />
          </div>

          {/* Decrement Button (-) */}
          <button
            type="button"
            onClick={handleDecrement}
            disabled={disabled || numValue <= 1}
            aria-label="Decrease passenger count"
            title="Decrease passengers"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "5px",
              border: "1px solid #CAD8E8",
              background: numValue <= 1 ? "#F8FAFC" : "#FFFFFF",
              color: numValue <= 1 ? "#94A3B8" : "#197DF1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: numValue <= 1 || disabled ? "not-allowed" : "pointer",
              transition: "all 0.15s ease",
              flexShrink: 0,
              padding: 0,
            }}
          >
            <Minus size={13} strokeWidth={2.6} />
          </button>

          {/* Value Input */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "3px",
            }}
          >
            <input
              type="text"
              inputMode="numeric"
              pattern="[1-8]"
              maxLength={1}
              value={inputValue}
              onChange={handleInputChange}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              title="Enter 1 to 8 passengers"
              aria-label="Number of passengers (1-8)"
              style={{
                width: "20px",
                textAlign: "center",
                fontFamily: FONT,
                fontWeight: 700,
                fontSize: "15px",
                lineHeight: "1",
                color: "rgba(0,0,0,0.85)",
                background: "transparent",
                border: "none",
                outline: "none",
                padding: 0,
                cursor: disabled ? "not-allowed" : "text",
              }}
            />
            <span
              style={{
                fontFamily: FONT,
                fontWeight: 600,
                fontSize: "12px",
                color: "rgba(0,0,0,0.55)",
                userSelect: "none",
                whiteSpace: "nowrap",
              }}
            >
              Pass.
            </span>
          </div>

          {/* Increment Button (+) */}
          <button
            type="button"
            onClick={handleIncrement}
            disabled={disabled || numValue >= 8}
            aria-label="Increase passenger count"
            title="Increase passengers"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "5px",
              border: "1px solid #CAD8E8",
              background: numValue >= 8 ? "#F8FAFC" : "#FFFFFF",
              color: numValue >= 8 ? "#94A3B8" : "#197DF1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: numValue >= 8 || disabled ? "not-allowed" : "pointer",
              transition: "all 0.15s ease",
              flexShrink: 0,
              padding: 0,
            }}
          >
            <Plus size={13} strokeWidth={2.6} />
          </button>
        </div>
      </label>
    </div>
  );
}

type HeroSectionProps = {
  onCompare?: (payload: CompareRequest) => Promise<void> | void;
  comparing?: boolean;
  compareError?: string | null;
};

export function HeroSection({
  onCompare,
  comparing = false,
  compareError = null,
}: HeroSectionProps) {
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [pickupCoords, setPickupCoords] = useState<{
    lat: number;
    lon: number;
    name: string;
  } | null>(null);
  const [dropoffCoords, setDropoffCoords] = useState<{
    lat: number;
    lon: number;
    name: string;
  } | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [bookingMode, setBookingMode] = useState<"now" | "later">("now");
  const [passengers, setPassengers] = useState<number>(4);
  const [localError, setLocalError] = useState<string | null>(null);
  const [mobileSearchField, setMobileSearchField] = useState<"pickup" | "dropoff" | null>(null);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    setRecentSearchOwner(isPending ? "pending" : session?.user?.id ?? null);
  }, [isPending, session?.user?.id]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const pickupValue = pickup.trim();
    const dropoffValue = dropoff.trim();

    if (!pickupValue || !dropoffValue) {
      setLocalError("Please enter both pickup and drop-off locations.");
      return;
    }

    setLocalError(null);
    rememberRecentPlace({
      name: pickupCoords?.name || pickupValue,
      subtitle: pickupValue,
      fullAddress: pickupValue,
      lat: pickupCoords?.lat ?? null,
      lon: pickupCoords?.lon ?? null,
    });
    rememberRecentPlace({
      name: dropoffCoords?.name || dropoffValue,
      subtitle: dropoffValue,
      fullAddress: dropoffValue,
      lat: dropoffCoords?.lat ?? null,
      lon: dropoffCoords?.lon ?? null,
    });
    await onCompare?.({
      pickup: pickupValue,
      dropoff: dropoffValue,
      pickup_lat: pickupCoords?.lat,
      pickup_lon: pickupCoords?.lon,
      dropoff_lat: dropoffCoords?.lat,
      dropoff_lon: dropoffCoords?.lon,
      pickup_name: pickupCoords?.name,
      dropoff_name: dropoffCoords?.name,
      passengers,
    });
  };

  const formError = localError || compareError;

  /* shared input box style */
  const inputBox: React.CSSProperties = {
    width: "100%",
    height: "51px",
    border: "1.5px solid #BED2E8",
    borderRadius: "7px",
    padding: "0 14px 0 40px",
    fontFamily: FONT,
    fontWeight: 400,
    lineHeight: "141%",
    letterSpacing: "0.01em",
    color: "rgba(0,0,0,0.85)",
    background: "#fff",
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: 700,
    lineHeight: "141%",
    letterSpacing: "0.01em",
    color: "#000000",
    display: "block",
    marginBottom: "6px",
  };

  return (
    <section
      id="home"
      className="hero-section"
      style={{ position: "relative", overflow: "hidden", minHeight: "900px" }}
    >
      <style>{`
        @media (max-width: 640px) {
          .hero-section {
            min-height: 0 !important;
            background: #f4fbff;
          }
          .hero-media {
            position: relative !important;
            inset: auto !important;
            height: 318px;
          }
          .hero-media::after {
            content: "";
            position: absolute;
            left: 0;
            right: 0;
            bottom: 0;
            height: 88px;
            background: linear-gradient(180deg, rgba(244, 251, 255, 0) 0%, #f4fbff 100%);
            pointer-events: none;
          }
          .hero-photo {
            object-position: 100% 34% !important;
          }
          .hero-wash {
            display: none !important;
          }
          .hero-tagline {
            margin-top: 8px !important;
            font-size: 12px !important;
            line-height: 1.45 !important;
            letter-spacing: 0.14em !important;
            color: #1b84b4 !important;
          }
          .hero-title {
            font-size: 34px !important;
            line-height: 1.12 !important;
            max-width: 100% !important;
          }
          .hero-title span {
            color: #197df1 !important;
          }
          .hero-copy {
            margin-top: 14px !important;
            font-size: 16px !important;
            line-height: 1.5 !important;
            color: #1a2736 !important;
          }
          .hero-search {
            margin-top: 22px !important;
          }
          .hero-end-space {
            height: 28px !important;
            background: #f4fbff;
          }
        }
      `}</style>
      {/* Full-bleed background image */}
      <div className="hero-media" style={{ position: "absolute", inset: 0, zIndex: 0 }}>
        <Image
          src="/images/hero-graphic.png"
          alt=""
          fill
          priority
          className="hero-photo"
          style={{ objectFit: "cover", objectPosition: "right center" }}
          sizes="100vw"
        />
      </div>

      {/* Blurry gradient backdrop behind content container */}
      <div
        aria-hidden="true"
        className="hero-wash"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          background:
            "linear-gradient(90deg, rgba(235, 248, 255, 0.94) 0%, rgba(238, 249, 255, 0.88) 32%, rgba(240, 249, 255, 0.6) 50%, rgba(255, 255, 255, 0) 72%)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          maskImage:
            "linear-gradient(to right, black 0%, black 40%, rgba(0,0,0,0.6) 55%, transparent 72%)",
          WebkitMaskImage:
            "linear-gradient(to right, black 0%, black 40%, rgba(0,0,0,0.6) 55%, transparent 72%)",
          pointerEvents: "none",
        }}
      />

      {/* Navbar overlaying hero graphic */}
      <Navbar />

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          margin: "0 auto",
        }}
        className="mx-auto w-full max-w-[1720px] px-4 sm:px-6 lg:px-[96px] xl:px-[113px]"
      >
        <div className="hero-copy-block">
        {/* Tagline */}
        <motion.p
          className="hero-tagline"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          style={{
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: "23px",
            lineHeight: "25px",
            letterSpacing: "0.32em",
            color: "#45B6ED",
            marginTop: "190px",
            marginBottom: "0",
          }}
        >
          A SMARTER WAY TO BOOK TAXIS
        </motion.p>

        {/* Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.22, ease: "easeOut" }}
          className="hero-title text-[46px] lg:text-[72px] xxl:text-[99px]"
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            lineHeight: "109%",
            letterSpacing: "0.01em",
            color: "#000000",
            maxWidth: "614px",
            marginTop: "16px",
            marginBottom: "0",
          }}
        >
          Compare Taxi Prices <span style={{ color: "#197DF1" }}> Across the UK</span>
        </motion.h1>

        {/* Description */}
        <motion.p
          className="hero-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: "easeOut" }}
          style={{
            fontFamily: FONT,
            fontWeight: 400,
            fontSize: "25px",
            lineHeight: "141%",
            letterSpacing: "0.01em",
            color: "#000000",
            maxWidth: "815px",
            marginTop: "58px",
            marginBottom: "0",
          }}
        >
          Enter your journey once and compare taxi fares from local operators in
          seconds. Save time, compare your options and choose the ride that
          works for you.
        </motion.p>
        </div>

        {/* Search Box */}
        <motion.div
          id="search"
          className="hero-search"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.48, ease: "easeOut" }}
          style={{ marginTop: "46px", maxWidth: "1160px", position: "relative", zIndex: 30 }}
        >
          <form onSubmit={onSubmit}>
            <div
              style={{
                background: "#FFFFFF",
                boxShadow: "-3px 2px 28.5px #C5ECFF",
                borderRadius: "18px",
                overflow: "visible",
                transition: "all 0.25s ease",
              }}
            >
              {/* Fields Row for Book Now mode */}
              {bookingMode === "now" ? (
                <div
                  style={{
                    padding: "26px 30px 22px",
                    gap: "16px",
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.1fr_1.1fr_auto_auto_auto] items-end"
                >
                  {/* Pickup Location */}
                  <PlaceAutocompleteInput
                    label="PICKUP LOCATION"
                    placeholder="Enter Pickup Location"
                    value={pickup}
                    onChange={(val) => {
                      setPickup(val);
                      if (!val) setPickupCoords(null);
                    }}
                    onSelectCoords={setPickupCoords}
                    icon={<MapPin size={17} fill="#197DF1" color="#197DF1" />}
                    labelStyle={labelStyle}
                    inputBoxStyle={inputBox}
                    required
                    disabled={comparing}
                    onMobileActivate={() => setMobileSearchField("pickup")}
                  />

                  {/* Drop-off Location */}
                  <PlaceAutocompleteInput
                    label="DROP-OFF LOCATION"
                    placeholder="Enter Drop-Off Location"
                    value={dropoff}
                    onChange={(val) => {
                      setDropoff(val);
                      if (!val) setDropoffCoords(null);
                    }}
                    onSelectCoords={setDropoffCoords}
                    icon={<MapPin size={17} fill="#08C5A1" color="#08C5A1" />}
                    labelStyle={labelStyle}
                    inputBoxStyle={inputBox}
                    required
                    disabled={comparing}
                    onMobileActivate={() => setMobileSearchField("dropoff")}
                  />

                  {/* Booking Mode options (Book Now / Book Later) */}
                  <div style={{ alignSelf: "end" }}>
                    <span
                      className="text-[12px] lg:text-[13px] xxl:text-[17px]"
                      style={{
                        ...labelStyle,
                        color: "rgba(0,0,0,0.55)",
                        fontWeight: 500,
                      }}
                    >
                      Booking Mode
                    </span>
                    <div
                      style={{
                        height: "51px",
                        display: "flex",
                        alignItems: "center",
                        gap: "24px",
                        padding: "0 6px",
                      }}
                    >
                      <BookingCheckbox
                        label="Book Now"
                        checked={true}
                        onClick={() => setBookingMode("now")}
                      />
                      <BookingCheckbox
                        label="Book Later"
                        checked={false}
                        onClick={() => setBookingMode("later")}
                      />
                    </div>
                  </div>

                  {/* Number of Passengers */}
                  <PassengerCounter
                    value={passengers}
                    onChange={setPassengers}
                    disabled={comparing}
                    labelStyle={labelStyle}
                  />

                  {/* Submit button */}
                  <div style={{ alignSelf: "end" }}>
                    <span
                      className="text-[12px] lg:text-[13px] xxl:text-[17px] hidden xl:block"
                      style={{ ...labelStyle, visibility: "hidden" }}
                    >
                      Action
                    </span>
                    <motion.button
                      type="submit"
                      disabled={comparing}
                      whileHover={
                        comparing
                          ? undefined
                          : { scale: 1.04, boxShadow: "0 8px 24px rgba(25, 125, 241, 0.4)" }
                      }
                      whileTap={comparing ? undefined : { scale: 0.96 }}
                      className="text-[13px] lg:text-[14px] xxl:text-[16px] w-full xl:w-auto"
                      style={{
                        height: "51px",
                        padding: "0 24px",
                        background: "#197DF1",
                        borderRadius: "7px",
                        border: "none",
                        cursor: comparing ? "wait" : "pointer",
                        opacity: comparing ? 0.75 : 1,
                        fontFamily: FONT,
                        fontWeight: 700,
                        lineHeight: "20px",
                        color: "#FFFFFF",
                        transition: "background 0.2s",
                        flexShrink: 0,
                        whiteSpace: "nowrap",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {comparing ? "Comparing..." : "Compare Prices"}
                    </motion.button>
                  </div>
                </div>
              ) : (
                /* Fields Row for Book Later mode — Single Row, same compact height! */
                <div
                  style={{
                    padding: "26px 30px 22px",
                    gap: "14px",
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.1fr_1.1fr_auto_auto_0.75fr_0.75fr_auto] items-end"
                >
                  {/* Pickup Location */}
                  <PlaceAutocompleteInput
                    label="PICKUP LOCATION"
                    placeholder="Enter Pickup Location"
                    value={pickup}
                    onChange={(val) => {
                      setPickup(val);
                      if (!val) setPickupCoords(null);
                    }}
                    onSelectCoords={setPickupCoords}
                    icon={<MapPin size={17} fill="#197DF1" color="#197DF1" />}
                    labelStyle={labelStyle}
                    inputBoxStyle={inputBox}
                    required
                    disabled={comparing}
                    onMobileActivate={() => setMobileSearchField("pickup")}
                  />

                  {/* Drop-off Location */}
                  <PlaceAutocompleteInput
                    label="DROP-OFF LOCATION"
                    placeholder="Enter Drop-Off Location"
                    value={dropoff}
                    onChange={(val) => {
                      setDropoff(val);
                      if (!val) setDropoffCoords(null);
                    }}
                    onSelectCoords={setDropoffCoords}
                    icon={<MapPin size={17} fill="#08C5A1" color="#08C5A1" />}
                    labelStyle={labelStyle}
                    inputBoxStyle={inputBox}
                    required
                    disabled={comparing}
                    onMobileActivate={() => setMobileSearchField("dropoff")}
                  />

                  {/* Booking Mode Checkboxes */}
                  <div style={{ alignSelf: "end" }}>
                    <span
                      className="text-[12px] lg:text-[13px] xxl:text-[17px]"
                      style={{
                        ...labelStyle,
                        color: "rgba(0,0,0,0.55)",
                        fontWeight: 500,
                      }}
                    >
                      Booking Mode
                    </span>
                    <div
                      style={{
                        height: "51px",
                        display: "flex",
                        alignItems: "center",
                        gap: "18px",
                        padding: "0 4px",
                      }}
                    >
                      <BookingCheckbox
                        label="Book Now"
                        checked={false}
                        onClick={() => setBookingMode("now")}
                      />
                      <BookingCheckbox
                        label="Book Later"
                        checked={true}
                        onClick={() => setBookingMode("later")}
                      />
                    </div>
                  </div>

                  {/* Number of Passengers */}
                  <PassengerCounter
                    value={passengers}
                    onChange={setPassengers}
                    disabled={comparing}
                    labelStyle={labelStyle}
                  />

                  {/* Date */}
                  <label style={{ display: "block" }}>
                    <span className="text-[12px] lg:text-[13px] xxl:text-[17px]" style={labelStyle}>
                      Date
                    </span>
                    <div style={{ position: "relative" }}>
                      <div
                        style={{
                          position: "absolute",
                          left: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          pointerEvents: "none",
                          display: "flex",
                          alignItems: "center",
                          zIndex: 1,
                        }}
                      >
                        <CalendarFilledIcon size={17} />
                      </div>
                      <input
                        type="text"
                        placeholder="Select Date"
                        value={date}
                        onFocus={(e) => (e.target.type = "date")}
                        onBlur={(e) => {
                          if (!e.target.value) e.target.type = "text";
                        }}
                        onClick={(e) => {
                          if ("showPicker" in e.currentTarget) {
                            try {
                              e.currentTarget.showPicker();
                            } catch {}
                          }
                        }}
                        onChange={(e) => setDate(e.target.value)}
                        style={{ ...inputBox, padding: "0 10px 0 36px", cursor: "pointer" }}
                        className="text-[11px] lg:text-[13px] xxl:text-[16px] placeholder:text-[#94A3B8]"
                      />
                    </div>
                  </label>

                  {/* Time */}
                  <label style={{ display: "block" }}>
                    <span className="text-[12px] lg:text-[13px] xxl:text-[17px]" style={labelStyle}>
                      Time
                    </span>
                    <div style={{ position: "relative" }}>
                      <div
                        style={{
                          position: "absolute",
                          left: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          pointerEvents: "none",
                          display: "flex",
                          alignItems: "center",
                          zIndex: 1,
                        }}
                      >
                        <ClockFilledIcon size={17} />
                      </div>
                      <input
                        type="text"
                        placeholder="Select Time"
                        value={time}
                        onFocus={(e) => (e.target.type = "time")}
                        onBlur={(e) => {
                          if (!e.target.value) e.target.type = "text";
                        }}
                        onClick={(e) => {
                          if ("showPicker" in e.currentTarget) {
                            try {
                              e.currentTarget.showPicker();
                            } catch {}
                          }
                        }}
                        onChange={(e) => setTime(e.target.value)}
                        style={{ ...inputBox, padding: "0 10px 0 36px", cursor: "pointer" }}
                        className="text-[11px] lg:text-[13px] xxl:text-[16px] placeholder:text-[#94A3B8]"
                      />
                    </div>
                  </label>

                  {/* Submit button */}
                  <div style={{ alignSelf: "end" }}>
                    <span
                      className="text-[12px] lg:text-[13px] xxl:text-[17px] hidden xl:block"
                      style={{ ...labelStyle, visibility: "hidden" }}
                    >
                      Action
                    </span>
                    <motion.button
                      type="submit"
                      disabled={comparing}
                      whileHover={
                        comparing
                          ? undefined
                          : { scale: 1.04, boxShadow: "0 8px 24px rgba(25, 125, 241, 0.4)" }
                      }
                      whileTap={comparing ? undefined : { scale: 0.96 }}
                      className="text-[13px] lg:text-[14px] xxl:text-[16px] w-full xl:w-auto"
                      style={{
                        height: "51px",
                        padding: "0 22px",
                        background: "#197DF1",
                        borderRadius: "7px",
                        border: "none",
                        cursor: comparing ? "wait" : "pointer",
                        opacity: comparing ? 0.75 : 1,
                        fontFamily: FONT,
                        fontWeight: 700,
                        lineHeight: "20px",
                        color: "#FFFFFF",
                        transition: "background 0.2s",
                        flexShrink: 0,
                        whiteSpace: "nowrap",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {comparing ? "Comparing..." : "Compare Prices"}
                    </motion.button>
                  </div>
                </div>
              )}

              {formError && (
                <p
                  style={{
                    margin: 0,
                    padding: "0 30px 14px",
                    fontFamily: FONT,
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#DC2626",
                  }}
                >
                  {formError}
                </p>
              )}

              {/* Trust Badges Row */}
              <div
                style={{
                  background: "#D1EFFD",
                  borderRadius: "0 0 17px 17px",
                  padding: "18px 34px",
                  display: "flex",
                  alignItems: "center",
                  gap: "48px",
                }}
                className="flex flex-wrap items-center gap-6 sm:gap-10"
              >
                {trustItems.map((item, index) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                    style={{ display: "flex", alignItems: "center", gap: "10px" }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "25px",
                        height: "25px",
                        borderRadius: "50%",
                        background: "#08C5A1",
                        flexShrink: 0,
                      }}
                    >
                      <Check size={12} color="#fff" strokeWidth={3} />
                    </span>
                    <span
                      className="text-[12px] lg:text-[14px] xxl:text-[18px]"
                      style={{
                        fontFamily: FONT,
                        fontWeight: 700,
                        // fontSize: "21px",
                        lineHeight: "141%",
                        letterSpacing: "0.01em",
                        color: "rgba(0,0,0,0.55)",
                      }}
                    >
                      {item}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </form>
        </motion.div>
      </div>

      <div className="hero-end-space" style={{ height: "60px" }} />

      <MobileJourneySearch
        open={mobileSearchField !== null}
        activeField={mobileSearchField ?? "pickup"}
        pickup={pickup}
        dropoff={dropoff}
        disabled={comparing}
        onActiveFieldChange={setMobileSearchField}
        onPickupChange={(value) => {
          setPickup(value);
          if (!value) setPickupCoords(null);
        }}
        onDropoffChange={(value) => {
          setDropoff(value);
          if (!value) setDropoffCoords(null);
        }}
        onPickupCoords={setPickupCoords}
        onDropoffCoords={setDropoffCoords}
        onClose={() => setMobileSearchField(null)}
      />
    </section>
  );
}
