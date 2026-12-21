"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { navLinks } from "@/lib/data";
import { authClient } from "@/lib/auth-client";
import { isContactLink, openContactModal } from "@/lib/contact";

export function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [active, setActive] = useState("Home");
  const [scrolled, setScrolled] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const userName = session?.user?.name?.trim() || "";
  const showGuestActions = !userName;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const closeMenu = () => {
      setOpen(false);
      setAccountOpen(false);
    };
    window.addEventListener("taxiscanner:close-nav", closeMenu);
    return () => window.removeEventListener("taxiscanner:close-nav", closeMenu);
  }, []);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [accountOpen]);

  const scrollToSearch = () => {
    if (window.location.pathname !== "/") {
      router.push("/#search");
      setOpen(false);
      return;
    }
    document.getElementById("search")?.scrollIntoView({ behavior: "smooth" });
    setOpen(false);
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    setAccountOpen(false);
    setOpen(false);
    window.location.assign("/");
  };

  return (
    <motion.header
      initial={{ y: -25, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md"
      style={{
        background: scrolled ? "rgba(255, 255, 255, 0.94)" : "rgba(255, 255, 255, 0.12)",
        boxShadow: scrolled ? "0 4px 24px rgba(0, 0, 0, 0.08)" : "none",
        transition: "background 0.3s ease, box-shadow 0.3s ease",
      }}
    >
      <div
        className="mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-14"
        style={{ height: "104px", maxWidth: "1920px" }}
      >
        <motion.a
          href="/#home"
          className="flex-shrink-0"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Image
            src="/images/logo.png"
            alt="TaxiScanner Logo"
            width={220}
            height={61}
            priority
            className="h-[42px] w-[148px] sm:h-[52px] sm:w-[184px] xl:h-[61px] xl:w-[220px]"
            style={{ objectFit: "contain" }}
          />
        </motion.a>

        <nav className="hidden items-center gap-5 xl:flex xl:gap-8">
          {navLinks.map((link) => (
            <motion.a
              key={link.label}
              href={link.href}
              onClick={(event) => {
                setActive(link.label);
                if (isContactLink(link.label)) {
                  event.preventDefault();
                  openContactModal();
                }
              }}
              className="relative text-[12px] lg:text-[14px] xxl:text-[18px]"
              whileHover={{ y: -1 }}
              style={{
                fontFamily: "'Noto Sans JP', 'LINE Seed JP', 'Inter', sans-serif",
                fontWeight: 700,
                lineHeight: "20px",
                color: "#000000",
                opacity: active === link.label ? 1 : 0.38,
                transition: "opacity 0.2s",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              {link.label}
              {active === link.label && (
                <motion.span
                  layoutId="navbar-active-pill"
                  className="absolute rounded-full"
                  style={{
                    bottom: "-10px",
                    left: 0,
                    width: "24px",
                    height: "3px",
                    background: "#197DF1",
                    borderRadius: "1.5px",
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </motion.a>
          ))}
        </nav>

        <div className="hidden xl:flex items-center gap-3">
          {showGuestActions && (
            <>
              <Link
                href="/login"
                style={{
                  fontFamily: "'LINE Seed JP', 'Inter', sans-serif",
                  fontWeight: 700,
                  fontSize: "15px",
                  color: "#0F172A",
                  textDecoration: "none",
                  padding: "0 8px",
                }}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                style={{
                  height: "46px",
                  padding: "0 18px",
                  borderRadius: "10px",
                  border: "1.5px solid #197DF1",
                  color: "#197DF1",
                  fontWeight: 700,
                  fontSize: "15px",
                  display: "inline-flex",
                  alignItems: "center",
                  textDecoration: "none",
                  background: "#FFFFFF",
                }}
              >
                Sign up
              </Link>
            </>
          )}

          {!isPending && userName && (
            <div ref={accountRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setAccountOpen((value) => !value)}
                style={{
                  height: "46px",
                  padding: "0 12px 0 8px",
                  borderRadius: "999px",
                  border: "1.5px solid #D6E6F7",
                  background: "#FFFFFF",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  maxWidth: "180px",
                }}
              >
                <span
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    background: "#197DF1",
                    color: "#FFFFFF",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: "13px",
                    flexShrink: 0,
                  }}
                >
                  {userName.charAt(0).toUpperCase()}
                </span>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: "14px",
                    color: "#0F172A",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {userName}
                </span>
              </button>
              {accountOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: "calc(100% + 8px)",
                    minWidth: "180px",
                    background: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "12px",
                    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.12)",
                    padding: "8px",
                    zIndex: 60,
                  }}
                >
                  <div style={{ padding: "8px 10px", color: "#64748B", fontSize: "12px" }}>
                    {session?.user?.email}
                  </div>
                  <Link
                    href="/change-password"
                    onClick={() => setAccountOpen(false)}
                    style={{
                      display: "block",
                      padding: "10px",
                      borderRadius: "8px",
                      fontWeight: 700,
                      color: "#0F172A",
                      textDecoration: "none",
                    }}
                  >
                    Change password
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      border: "none",
                      background: "transparent",
                      padding: "10px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: 700,
                      color: "#0F172A",
                    }}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}

          <motion.button
            onClick={scrollToSearch}
            whileHover={{ scale: 1.04, boxShadow: "0 8px 24px rgba(25, 125, 241, 0.35)" }}
            whileTap={{ scale: 0.96 }}
            style={{
              width: "170px",
              height: "54px",
              background: "#197DF1",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              fontFamily: "'LINE Seed JP', 'Inter', sans-serif",
              fontWeight: 700,
              fontSize: "16px",
              lineHeight: "20px",
              color: "#FFFFFF",
              transition: "background 0.2s",
            }}
          >
            Compare Prices
          </motion.button>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          {showGuestActions ? (
            <>
              <Link
                href="/login"
                style={{
                  fontWeight: 700,
                  fontSize: "14px",
                  color: "#0F172A",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                style={{
                  height: "36px",
                  padding: "0 10px",
                  borderRadius: "8px",
                  border: "1.5px solid #197DF1",
                  color: "#197DF1",
                  fontWeight: 700,
                  fontSize: "13px",
                  display: "inline-flex",
                  alignItems: "center",
                  textDecoration: "none",
                  background: "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                Sign up
              </Link>
            </>
          ) : (
            <span
              style={{
                maxWidth: "92px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                fontWeight: 700,
                fontSize: "14px",
                color: "#0F172A",
              }}
            >
              {userName}
            </span>
          )}
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-ink"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </motion.button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-slate-100 bg-white px-4 py-4 xl:hidden"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(event) => {
                    setActive(link.label);
                    setOpen(false);
                    if (isContactLink(link.label)) {
                      event.preventDefault();
                      openContactModal();
                    }
                  }}
                  style={{
                    fontWeight: 700,
                    fontSize: "16px",
                    color: active === link.label ? "#197DF1" : "rgba(0,0,0,0.6)",
                    padding: "8px 12px",
                    borderRadius: "8px",
                    textDecoration: "none",
                  }}
                >
                  {link.label}
                </a>
              ))}

              {showGuestActions && (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    style={{
                      fontWeight: 700,
                      fontSize: "16px",
                      color: "#0F172A",
                      padding: "8px 12px",
                      textDecoration: "none",
                    }}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setOpen(false)}
                    style={{
                      fontWeight: 700,
                      fontSize: "16px",
                      color: "#197DF1",
                      padding: "8px 12px",
                      textDecoration: "none",
                    }}
                  >
                    Sign up
                  </Link>
                </>
              )}

              {!isPending && userName && (
                <div style={{ padding: "8px 12px" }}>
                  <div style={{ fontWeight: 700, fontSize: "16px", color: "#0F172A" }}>{userName}</div>
                  <Link
                    href="/change-password"
                    onClick={() => setOpen(false)}
                    style={{
                      display: "inline-block",
                      marginTop: "8px",
                      color: "#197DF1",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    Change password
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    style={{
                      display: "block",
                      marginTop: "8px",
                      border: "none",
                      background: "transparent",
                      padding: 0,
                      color: "#197DF1",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Log out
                  </button>
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={scrollToSearch}
                style={{
                  marginTop: "8px",
                  width: "100%",
                  height: "50px",
                  background: "#197DF1",
                  borderRadius: "10px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: "16px",
                  color: "#FFFFFF",
                }}
              >
                Compare Prices
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
