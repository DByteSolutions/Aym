"use client";
import {useCopy} from "@/app/lib/site";import {NAV_DEFAULTS} from "@/app/lib/cmsSchemas";

import { useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart, Menu, X, Search, User } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { useCurrency } from "@/app/context/CurrencyContext";
import {
  DASHBOARD_PATH,
  fetchMe,
  logoutAndRedirect,
  type AuthUser,
} from "@/app/lib/roleAuth";
import styles from "./Header.module.css";

function FacebookIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12.06C22 6.51 17.52 2 12 2S2 6.51 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Header({
  cartCount = 0,
  wishlistCount = 0,
}: {
  cartCount?: number;
  wishlistCount?: number;
}) {
  const nav=useCopy<Omit<typeof NAV_DEFAULTS,"items"> & {items:{label:string,visible:boolean,href:string,children?:typeof NAV_DEFAULTS.items}[],logo:string,cta:{href:string,label:string,visible:boolean}}>("navigation");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { openCart } = useCart();
  const { currency, setCurrency } = useCurrency();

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
    const avatar = user?.avatar;
    if (!avatar) {
      setAvatarSrc(null);
      return;
    }
    if (/^https?:\/\//.test(avatar)) {
      setAvatarSrc(avatar);
      return;
    }
    let active = true;
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
    fetch(`${apiBase}/media/resolve?key=${encodeURIComponent(avatar)}&kind=image`, {
      credentials: "include",
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d) => {
        const url = d?.url || d?.data?.url;
        if (active && url) setAvatarSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.avatar]);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/all-courses?search=${encodeURIComponent(trimmed)}`);
    setMenuOpen(false);
  }

  function handleCartClick() {
    openCart();
    setMenuOpen(false);
  }

  return (
    <header className={styles.header} data-home={pathname === "/" || undefined}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo}>
          <Image
            unoptimized src={nav.logo || (pathname === "/" ? "/twin/logo.png" : "/aym-yoga-school-logo.png")}
            alt="AYM Yoga School"
            width={194}
            height={56}
            className={styles.logoImage}
          />
        </Link>

        <button
          className={styles.menuToggle}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`}>
          <div className={styles.centerNav}>
            {nav.announcement?.visible&&<a href={nav.announcement.link}>{nav.announcement.text}</a>}
{[...(nav.items??NAV_DEFAULTS.items),nav.cta].map((item: {label:string,href:string,visible:boolean,children?:typeof NAV_DEFAULTS.items}|undefined,i)=>item?.visible&&("children" in item&&item.children?.length?<details key={i}><summary>{item.label}</summary><div style={{position:"absolute",background:"white",padding:12}}><a href={item.href}>{item.label}</a>{item.children.filter(c=>c.visible).map(c=><div key={c.href}><a href={c.href}>{c.label}</a></div>)}</div></details>:<Link key={i} href={item.href} className={styles.navLink} onClick={()=>setMenuOpen(false)}>{item.label}</Link>))}
</div>

          <div className={styles.rightGroup}>
            <form
              className={styles.searchForm}
              role="search"
              onSubmit={handleSearch}
            >
              <Search size={16} className={styles.searchIcon} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for courses..."
                className={styles.searchInput}
                aria-label="Search for courses"
              />
            </form>

            <div className={styles.mobileDivider} />

            <div className={styles.actions}>
              {!user && (
                <div className={styles.currencySwitch} role="group" aria-label="Currency">
                  {(["INR", "USD"] as const).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      className={`${styles.currencyOption} ${currency === cur ? styles.currencyOptionActive : ""}`}
                      onClick={() => setCurrency(cur)}
                      aria-pressed={currency === cur}
                      aria-label={cur === "INR" ? "Show prices in Indian Rupees" : "Show prices in US Dollars"}
                    >
                      {cur === "INR" ? "₹" : "$"}
                    </button>
                  ))}
                </div>
              )}

              <Link
                href="/wishlist"
                className={styles.iconBtn}
                aria-label="Wishlist"
                onClick={() => setMenuOpen(false)}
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
                onClick={handleCartClick}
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
                    onClick={() => setUserMenuOpen((v) => !v)}
                  >
                    {user.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarSrc || user.avatar} alt="" className={styles.avatarImg} />
                    ) : (
                      <span className={styles.avatarInitials}>
                        {initials(user.name)}
                      </span>
                    )}
                  </button>

                  {userMenuOpen && (
                    <>
                      <button
                        type="button"
                        className={styles.menuBackdrop}
                        aria-label="Close menu"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className={styles.userDropdown}>
                        <div className={styles.userDropdownHead}>
                          <span className={styles.userDropdownName}>{user.name}</span>
                          <span className={styles.userDropdownEmail}>{user.email}</span>
                        </div>
                        <Link
                          href={DASHBOARD_PATH[user.role] ?? "/auth/login"}
                          className={styles.userDropdownItem}
                          onClick={() => setUserMenuOpen(false)}
                        >
                          Dashboard
                        </Link>
                        <button
                          type="button"
                          className={styles.userDropdownItem}
                          onClick={() => {
                            setUserMenuOpen(false);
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
                  onClick={() => setMenuOpen(false)}
                >
                  <User size={19} />
                </Link>
              )}
              {/* <Link href="/admin/register" className={styles.signupBtn} onClick={() => setMenuOpen(false)}>
                Sign Up
              </Link> */}
            </div>
          </div>
        </nav>
      </div>

      {menuOpen && (
        <button
          type="button"
          className={styles.backdrop}
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </header>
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
