"use client";
import { useCopy } from "@/app/lib/site";
import { NAV_DEFAULTS } from "@/app/lib/cmsSchemas";

import { useEffect, useState, useRef, type PointerEvent } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart, X, Search, User } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { useCurrency } from "@/app/context/CurrencyContext";
import {
  DASHBOARD_PATH,
  fetchMe,
  logoutAndRedirect,
  type AuthUser,
} from "@/app/lib/roleAuth";
import styles from "./Header.module.css";

import { useWishlist } from "@/app/context/WishlistContext";
import CourseSearch from "./CourseSearch";

type Panel = "menu" | "search" | "profile" | null;

// Measure the stationary link so tilting its contents never moves the hit area.
function tiltLogo({
  currentTarget: link,
  clientX,
  clientY,
  pointerType,
}: PointerEvent<HTMLAnchorElement>) {
  if (pointerType === "touch") return;
  link.toggleAttribute("data-tilt", true);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = link.getBoundingClientRect();
  const x = (clientX - rect.left) / rect.width - 0.5;
  const y = (clientY - rect.top) / rect.height - 0.5;
  link.style.setProperty("--logo-pitch", `${y * 20}deg`);
  link.style.setProperty("--logo-yaw", `${-x * 16}deg`);
}

function resetLogo({ currentTarget: link }: PointerEvent<HTMLAnchorElement>) {
  link.removeAttribute("data-tilt");
  link.style.removeProperty("--logo-pitch");
  link.style.removeProperty("--logo-yaw");
}

export default function Header() {
  const nav = useCopy<
    Omit<typeof NAV_DEFAULTS, "items"> & {
      items: {
        label: string;
        visible: boolean;
        href: string;
        children?: typeof NAV_DEFAULTS.items;
      }[];
      logo: string;
      cta: { href: string; label: string; visible: boolean };
    }
  >("navigation");
  const [panel, setPanel] = useState<Panel>(null);

  const userMenuOpen = panel === "profile";
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const profileButton = useRef<HTMLButtonElement>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [resolved, setResolved] = useState<{ key: string; url: string }>();
  const avatar = user?.avatar;
  const avatarSrc =
    avatar &&
    (/^https?:\/\//.test(avatar)
      ? avatar
      : resolved?.key === avatar
        ? resolved.url
        : undefined);
  const pathname = usePathname();
  const home =
    ["/", "/all-courses", "/free-courses", "/contact-us"].includes(pathname) ||
    pathname.startsWith("/course/") ||
    pathname.startsWith("/free-courses/");
  const logo = nav.logo || "/aym-yoga-school-logo.png";
  const menuOpen = panel === "menu";
  const { openCart, totalItems: cartCount } = useCart();
  const { items } = useWishlist();
  const wishlistCount = items.length;
  const { currency, setCurrency } = useCurrency();

  useEffect(() => {
    if (!home) return;
    const element = header.current!;
    function sync() {
      element.toggleAttribute("data-scrolled", window.scrollY > 48);
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [home]);

  useEffect(() => {
    const element = header.current!;
    let lastY = window.scrollY;
    function sync() {
      const y = window.scrollY;
      element.toggleAttribute("data-hidden", y > lastY && y > 200);
      lastY = y;
    }
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  function dismiss() {
    setPanel(null);
    header.current
      ?.querySelectorAll("details[open]")
      .forEach((el) => el.removeAttribute("open"));
  }

  useEffect(() => {
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) dismiss();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);

  // Re-check the session on every navigation so login/logout is reflected
  useEffect(() => {
    let active = true;
    fetchMe()
      .then((u) => {
        if (active) setUser(u);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  // Avatar may be an S3 key — resolve it to a temporary signed URL for display
  useEffect(() => {
    if (!avatar || /^https?:\/\//.test(avatar)) return;
    let active = true;
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
    fetch(
      `${apiBase}/media/resolve?key=${encodeURIComponent(avatar)}&kind=image`,
      {
        credentials: "include",
        cache: "no-store",
      },
    )
      .then((r) => r.json())
      .then((d) => {
        const url = d?.url || d?.data?.url;
        if (active && url) setResolved({ key: avatar, url });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [avatar]);

  const currencySwitch = !user && (
    <div className={styles.currencySwitch} role="group" aria-label="Currency">
      {(["INR", "USD"] as const).map((cur) => (
        <button
          key={cur}
          type="button"
          className={`${styles.currencyOption} ${currency === cur ? styles.currencyOptionActive : ""}`}
          onClick={() => setCurrency(cur)}
          aria-pressed={currency === cur}
          aria-label={
            cur === "INR"
              ? "Show prices in Indian Rupees"
              : "Show prices in US Dollars"
          }
        >
          {cur === "INR" ? "₹" : "$"}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <header
        ref={header}
        className={styles.header}
        data-home={home || undefined}
        onFocusCapture={(e) => {
          if (!e.target.closest("details")) {
            e.currentTarget
              .querySelector("details[open]")
              ?.removeAttribute("open");
          }
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          const open = e.currentTarget.querySelector("details[open] summary");
          if (!panel && !open) return;
          e.stopPropagation();
          if (open instanceof HTMLElement) open.focus();
          else if (panel === "profile") profileButton.current?.focus();
          else if (panel === "menu") menuButton.current?.focus();
          else if (searchButton.current?.offsetWidth)
            searchButton.current.focus();
          else if (panel === "search")
            e.currentTarget.querySelector("input")?.focus();
          dismiss();
        }}
      >
        <div className={styles.inner}>
          <Link
            href="/"
            className={styles.logo}
            onClick={dismiss}
            onPointerEnter={tiltLogo}
            onPointerMove={tiltLogo}
            onPointerLeave={resetLogo}
            onPointerCancel={resetLogo}
          >
            <span className={styles.logoFace}>
              <Image
                unoptimized
                src={logo}
                alt="AYM Yoga School"
                width={267}
                height={82}
                className={styles.logoImage}
              />
            </span>
          </Link>

          <button
            ref={menuButton}
            className={styles.menuToggle}
            onClick={() => setPanel(menuOpen ? null : "menu")}
            aria-expanded={menuOpen}
            aria-controls="site-links"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? (
              <X size={20} />
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M2 8h20M2 16h20" />
              </svg>
            )}
          </button>
          <nav
            id="site-nav"
            aria-label="Main"
            className={styles.nav + " " + (menuOpen ? styles.navOpen : "")}
          >
            <div id="site-links" className={styles.centerNav}>
              {nav.announcement?.visible && (
                <a href={nav.announcement.link} onClick={dismiss}>
                  {nav.announcement.text}
                </a>
              )}
              {[...(nav.items ?? NAV_DEFAULTS.items), nav.cta].map(
                (item, i) => {
                  if (!item?.visible) return null;
                  const children =
                    "children" in item ? item.children : undefined;
                  return Array.isArray(children) && children.length ? (
                    <details
                      key={i}
                      name="site-links"
                      onToggle={(e) => {
                        if (e.currentTarget.open && !menuOpen) setPanel(null);
                      }}
                    >
                      <summary className={styles.navLink}>{item.label}</summary>
                      <div className={styles.submenu}>
                        <a href={item.href} onClick={dismiss}>
                          {item.label}
                        </a>
                        {children
                          .filter((c) => c.visible)
                          .map((c) => (
                            <a key={c.href} href={c.href} onClick={dismiss}>
                              {c.label}
                            </a>
                          ))}
                      </div>
                    </details>
                  ) : (
                    <Link
                      key={i}
                      href={item.href}
                      className={styles.navLink}
                      onClick={dismiss}
                    >
                      {item.label}
                    </Link>
                  );
                },
              )}
              {currencySwitch}
            </div>
            <div className={styles.rightGroup}>
              <button
                ref={searchButton}
                className={styles.searchToggle}
                type="button"
                aria-expanded={panel === "search"}
                aria-controls="course-search"
                aria-label="Search courses"
                onClick={() => setPanel(panel === "search" ? null : "search")}
              >
                {panel === "search" ? <X /> : <Search />}
              </button>
              <CourseSearch
                expanded={panel === "search"}
                onOpen={() => setPanel("search")}
                onClose={dismiss}
              />
              <div className={styles.actions}>
                <Link
                  href="/wishlist"
                  className={styles.iconBtn}
                  aria-label="Wishlist"
                  onClick={dismiss}
                >
                  <Heart size={19} />
                  {wishlistCount > 0 && (
                    <span className={styles.cartBadge}>{wishlistCount}</span>
                  )}
                </Link>

                <button
                  type="button"
                  className={styles.iconBtn}
                  aria-label="Cart"
                  onClick={() => {
                    dismiss();
                    openCart();
                  }}
                >
                  <ShoppingCart size={19} />
                  {cartCount > 0 && (
                    <span className={styles.cartBadge}>{cartCount}</span>
                  )}
                </button>

                {user ? (
                  <div className={styles.userWrap}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label="Account menu"
                      aria-expanded={userMenuOpen}
                      ref={profileButton}
                      onClick={() => setPanel(userMenuOpen ? null : "profile")}
                    >
                      {avatarSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarSrc}
                          alt=""
                          className={styles.avatarImg}
                        />
                      ) : (
                        <span className={styles.avatarInitials}>
                          {initials(user.name)}
                        </span>
                      )}
                    </button>

                    {userMenuOpen && (
                      <>
                        <div className={styles.userDropdown}>
                          <div className={styles.userDropdownHead}>
                            <span className={styles.userDropdownName}>
                              {user.name}
                            </span>
                            <span className={styles.userDropdownEmail}>
                              {user.email}
                            </span>
                          </div>
                          <Link
                            href={DASHBOARD_PATH[user.role] ?? "/auth/login"}
                            className={styles.userDropdownItem}
                            onClick={dismiss}
                          >
                            Dashboard
                          </Link>
                          <button
                            type="button"
                            className={styles.userDropdownItem}
                            onClick={() => {
                              dismiss();
                              logoutAndRedirect();
                            }}
                          >
                            Logout
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <Link
                    href="/auth/login"
                    className={styles.iconBtn}
                    aria-label="Login"
                    onClick={dismiss}
                  >
                    <User size={19} />
                  </Link>
                )}
              </div>
            </div>
          </nav>
        </div>
      </header>
      {!home && <div className={styles.headerSpace} aria-hidden="true" />}
    </>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}
