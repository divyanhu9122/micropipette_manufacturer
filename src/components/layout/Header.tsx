"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import CatalogueImage from "@/components/products/CatalogueImage";
import { usePathname, useRouter } from "next/navigation";
import { usePresence } from "@/components/motion/motion";
import { useSiteSettings } from "@/features/site/SiteSettings";
import UniversalSearchBar from "@/features/search/UniversalSearchBar";

// Keep in step with the header's max-width: 1240px rule in globals.css.
const DESKTOP_MENU = "(min-width: 1241px)";

interface HeaderProps {
  onOpenQuote?: () => void;
}

export default function Header({ onOpenQuote }: HeaderProps) {
  const router = useRouter();
  const settings = useSiteSettings();
  const contact = settings.contact || {};
  const site = settings.site || {};
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuPresent = usePresence(mobileMenuOpen);
  const searchPresent = usePresence(searchOpen);
  const [headerHidden, setHeaderHidden] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileSearchTriggerRef = useRef<HTMLButtonElement>(null);
  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    const trigger = window.matchMedia(DESKTOP_MENU).matches
      ? searchTriggerRef.current
      : mobileSearchTriggerRef.current;
    trigger?.focus();
  }, []);

  // Close menus on route navigation
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setSearchOpen(false);
    setMobileMenuOpen(false);
  }

  // Click outside to close search panel
  useEffect(() => {
    if (!searchOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchOpen]);

  // Escape key listener for search and mobile drawer
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (searchOpen) {
          event.preventDefault();
          closeSearch();
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, mobileMenuOpen, closeSearch]);

  // Responsive listener for closing mobile menu on desktop resize
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_MENU);
    const closeOnDesktop = () => {
      if (desktop.matches) {
        setMobileMenuOpen(false);
      }
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  // Header scroll hide/show listener
  useEffect(() => {
    const tolerance = 8;
    const getScrollY = () =>
      Math.max(
        0,
        Math.min(
          window.scrollY,
          document.documentElement.scrollHeight - window.innerHeight,
        ),
      );
    let previousY = getScrollY();
    let travel = 0;
    let frame: number | null = null;

    const updateHeader = () => {
      frame = null;
      const currentY = getScrollY();
      const delta = currentY - previousY;
      previousY = currentY;

      // Keep the initial header visible; clamp overscroll at both page edges.
      if (
        currentY <= (headerRef.current?.offsetHeight ?? 0) ||
        mobileMenuOpen ||
        searchOpen
      ) {
        travel = 0;
        setHeaderHidden(false);
        return;
      }
      if (delta === 0) return;
      travel = Math.sign(delta) === Math.sign(travel) ? travel + delta : delta;
      if (Math.abs(travel) >= tolerance) {
        setHeaderHidden(travel > 0);
        travel = 0;
      }
    };

    const onScroll = () => {
      if (frame === null) frame = window.requestAnimationFrame(updateHeader);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, [mobileMenuOpen, searchOpen]);

  const contactButton = (
    <Link className="btn primary header-contact" href="/contact">
      Contact
    </Link>
  );

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span className="topbar-platform">
            B2B Scientific & Laboratory Equipment Platform
          </span>
          <div className="topbar-actions">
            {contact.email && (
              <a href={`mailto:${contact.email}`}>
                <span aria-hidden="true">✉</span> {contact.email}
              </a>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}>
                <span aria-hidden="true">☎</span> {contact.phone}
              </a>
            )}
            <button
              className="topbar-quote"
              type="button"
              onClick={() =>
                onOpenQuote ? onOpenQuote() : router.push("/request-quote")
              }
            >
              Request a Quote
            </button>
          </div>
        </div>
      </div>

      <header
        ref={headerRef}
        className={`header${headerHidden && !mobileMenuOpen && !searchOpen ? " header--hidden" : ""}`}
      >
        <div className="wrap">
          <Link href="/" className="logo">
            <CatalogueImage
              className="logo-image"
              sizes="(max-width: 640px) 160px, 240px"
              src={
                site.logo ||
                "/images/brand/micropipette-manufacturer-logo-480.webp"
              }
              alt={site.name || "Micropipette Manufacturer logo"}
              width={866}
              height={288}
              loading="eager"
              fetchPriority="high"
            />
          </Link>

          {/* Desktop Navigation Shell (never shrinks; keeps all links visible) */}
          <div className="nav-shell">
            <div className="nav-links-wrap">
              <nav className="nav" aria-label="Main navigation">
                <Link
                  className={pathname === "/" ? "active" : ""}
                  href="/"
                  aria-current={pathname === "/" ? "page" : undefined}
                >
                  Home
                </Link>
                <Link
                  className={pathname?.startsWith("/products") ? "active" : ""}
                  href="/products"
                >
                  Products
                </Link>
                <Link
                  className={pathname?.startsWith("/brands") ? "active" : ""}
                  href="/brands"
                >
                  Brands
                </Link>
                <Link
                  className={pathname?.startsWith("/oem") ? "active" : ""}
                  href="/oem"
                >
                  OEM
                </Link>
                <Link
                  className={
                    pathname?.startsWith("/applications") ? "active" : ""
                  }
                  href="/applications"
                >
                  Applications
                </Link>
                <Link
                  className={pathname?.startsWith("/resources") ? "active" : ""}
                  href="/resources"
                >
                  Resources
                </Link>
                <Link
                  className={pathname?.startsWith("/blog") ? "active" : ""}
                  href="/blog"
                >
                  Blog
                </Link>

                {/* Small Search Icon Button in the Nav Bar */}
                <button
                  ref={searchTriggerRef}
                  type="button"
                  className={`nav-search-trigger${searchOpen ? " active" : ""}`}
                  onClick={() => setSearchOpen((prev) => !prev)}
                  aria-label="Search"
                  aria-expanded={searchOpen}
                  aria-controls="header-search-panel"
                  title="Search website"
                >
                  <svg
                    className="nav-search-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </nav>

              {contactButton}
            </div>
          </div>

          {/* Mobile Header Actions (Search Icon + Menu Button) */}
          <div className="mobile-header-actions">
            <button
              ref={mobileSearchTriggerRef}
              className={`mobile-search-toggle${searchOpen ? " active" : ""}`}
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                if (!searchOpen) setMobileMenuOpen(false);
              }}
              aria-label="Search"
              aria-expanded={searchOpen}
              aria-controls="header-search-panel"
              title="Search website"
            >
              <svg
                className="nav-search-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            <button
              ref={menuButtonRef}
              className="btn ghost menu-toggle"
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                if (!mobileMenuOpen) setSearchOpen(false);
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {/* Search Panel (opens directly below header for both desktop and mobile) */}
        {searchPresent && (
          <div
            className="header-search-panel"
            id="header-search-panel"
            inert={!searchOpen}
            role="region"
            aria-label="Site Search"
            onBlur={(event) => {
              // Let the trigger's click toggle the current state. Closing here
              // first would make that same click immediately reopen the panel.
              if (
                !event.currentTarget.contains(event.relatedTarget) &&
                event.relatedTarget !== searchTriggerRef.current &&
                event.relatedTarget !== mobileSearchTriggerRef.current
              ) {
                setSearchOpen(false);
              }
            }}
          >
            <div className="header-search-inner-wrap">
              <Suspense fallback={<div style={{ height: 38, flex: 1 }} />}>
                <UniversalSearchBar
                  id="header-universal-search"
                  autoFocus
                  panel
                  className="nav-search-inner"
                  placeholder="Search the website…"
                  onNavigate={() => setSearchOpen(false)}
                  onClose={closeSearch}
                />
              </Suspense>
              <button
                type="button"
                className="nav-search-close"
                onClick={closeSearch}
                aria-label="Close search"
                title="Close search (Esc)"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Mobile Navigation Drawer */}
        {menuPresent && (
          <div
            className="mobile-menu-drawer"
            id="mobile-navigation"
            inert={!mobileMenuOpen}
          >
            <Link href="/" onClick={() => setMobileMenuOpen(false)}>
              Home
            </Link>
            <Link href="/products" onClick={() => setMobileMenuOpen(false)}>
              Products
            </Link>
            <Link href="/brands" onClick={() => setMobileMenuOpen(false)}>
              Brands
            </Link>
            <Link href="/oem" onClick={() => setMobileMenuOpen(false)}>
              OEM
            </Link>
            <Link href="/applications" onClick={() => setMobileMenuOpen(false)}>
              Applications
            </Link>
            <Link href="/resources" onClick={() => setMobileMenuOpen(false)}>
              Resources
            </Link>
            <Link href="/blog" onClick={() => setMobileMenuOpen(false)}>
              Blog
            </Link>
            <Link
              className="btn primary"
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </Link>
          </div>
        )}
      </header>
      <div className="header-spacer" aria-hidden="true" />
    </>
  );
}
