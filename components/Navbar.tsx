"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { GumihoLogo } from "@/components/Icons";
import LiveSearch from "@/components/LiveSearch";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsSearchOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/kdramas", label: "K-Dramas" },
    { href: "/american", label: "American" },
  ];

  const isTransparent = isHome && !scrolled && !isSearchOpen && !mobileMenuOpen;

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isTransparent
            ? "bg-gradient-to-b from-black/55 via-black/20 to-transparent border-b border-transparent"
            : "bg-[#19191b]/92 backdrop-blur-xl border-b border-white/[0.07]"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-8 sm:py-4">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white transition hover:opacity-85 shrink-0"
          >
            <div className="flex size-8 items-center justify-center rounded-full bg-white text-[#19191b] shadow-sm">
              <GumihoLogo className="size-4.5" />
            </div>
            <span className="text-base sm:text-lg font-medium tracking-tight">
              Gumiho
            </span>
          </Link>

          {/* Desktop Right Group: Links + Search + Saved Pill */}
          <div className="hidden items-center gap-6 md:flex">
            <nav className="flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`text-xs tracking-wide transition ${
                      isActive
                        ? "text-white font-medium"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Subtle Desktop Search */}
            <LiveSearch variant="desktop" />

            {/* Pill Outline Button matching reference Login button */}
            <Link
              href="/library"
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                pathname.startsWith("/library")
                  ? "border-[#d6b27e] bg-[#d6b27e]/15 text-[#d6b27e]"
                  : "border-white/25 text-white/90 hover:border-white/60 hover:bg-white/10"
              }`}
            >
              Saved
            </Link>
          </div>

          {/* Mobile Action Buttons */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => {
                setIsSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              aria-expanded={isSearchOpen}
              aria-label={isSearchOpen ? "Close search" : "Open search"}
              className={`flex size-9 items-center justify-center rounded-full border transition active:scale-95 ${
                isSearchOpen
                  ? "border-[#d6b27e] bg-[#d6b27e]/20 text-[#d6b27e]"
                  : "border-white/20 bg-black/25 text-white/85 hover:border-white/40"
              }`}
            >
              {isSearchOpen ? <X className="size-4" /> : <Search className="size-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setIsSearchOpen(false);
              }}
              aria-label="Open menu"
              className="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/25 text-white/85 hover:border-white/40"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Live Search */}
        {isSearchOpen && (
          <div className="border-t border-white/[0.06] bg-[#19191b]/95 px-4 py-3 md:hidden">
            <LiveSearch
              variant="mobile"
              autoFocus
              onSelect={() => setIsSearchOpen(false)}
            />
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-white/[0.06] bg-[#19191b]/95 px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-sm transition ${
                      isActive
                        ? "bg-white/10 text-white font-medium"
                        : "text-white/75 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/library"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-3 py-2.5 text-sm transition ${
                  pathname.startsWith("/library")
                    ? "bg-[#d6b27e]/15 text-[#d6b27e] font-medium"
                    : "text-white/75 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                Saved
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Spacer for non-home pages so content sits cleanly below the fixed navbar */}
      {!isHome && <div className="h-[62px] sm:h-[68px]" />}
    </>
  );
}
