"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  GraduationCap,
  Wallet,
  Gift,
  ClipboardList,
  CalendarDays,
  Video,
  Newspaper,
  Award,
  Settings,
  User,
  LogOut,
  X,
  Globe,
  Sparkles,
} from "lucide-react";
import {modules} from "./cms/modules";
import RoleGuard from "@/app/components/auth/RoleGuard";
import { logoutAndRedirect } from "@/app/lib/roleAuth";
import AdminTopbar from "@/app/components/admin/AdminTopbar";
import ContentProtection from "@/app/components/protection/ContentProtection";
import styles from "./layout.module.css";

const overviewItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
];

const manageItems = [
  { label: "Courses", href: "/admin/courses", icon: BookOpen },
  { label: "Free Courses", href: "/admin/free-courses", icon: Gift },
  { label: "Students", href: "/admin/students", icon: Users },
  { label: "Instructors", href: "/admin/instructors", icon: GraduationCap },
  { label: "Calendar", href: "/admin/calendar", icon: CalendarDays },
  { label: "Start Live Class", href: "/admin/calendar?new=1", icon: Video },
  { label: "Assignments", href: "/admin/assignments", icon: ClipboardList },
  { label: "Payments", href: "/admin/payments", icon: Wallet },
  { label: "Blogs", href: "/admin/blogs", icon: Newspaper },
  { label: "Certifications", href: "/admin/certifications", icon: Award },
];

function isActive(pathname: string, href: string) {
  const path = href.split("?")[0];
  return path === "/admin" ? pathname === "/admin" : pathname.startsWith(path);
}

type NavEntry = {
  label: string;
  href: string;
  icon: React.ElementType;
  external?: boolean;
};

function NavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavEntry;
  pathname: string;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  const active = !item.external && isActive(pathname, item.href);
  return (
    <Link
      href={item.href}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      className={`${styles.navItem} ${active ? styles.navActive : ""}`}
      onClick={onNavigate}
    >
      <span className={`${styles.navIcon} ${active ? styles.navIconActive : ""}`}>
        <Icon size={16} />
      </span>
      <span className={styles.navLabel}>{item.label}</span>
      {active && <span className={styles.navIndicator} />}
    </Link>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <RoleGuard allow="admin">
      <div className={styles.wrapper}>
        {mobileOpen && (
          <div
            className={styles.overlay}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}
        >
          <div className={styles.sidebarHeader}>
            <Link href="/admin" className={styles.brand} onClick={closeMobile}>
              <span className={styles.brandMark}>
                <Sparkles size={15} />
              </span>
              <span className={styles.brandText}>
                <span className={styles.brandTitle}>AYM Admin</span>
                <span className={styles.brandSub}>Yoga School</span>
              </span>
            </Link>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          <nav className={styles.nav}>
            <div className={styles.navGroup}>
              <span className={styles.navGroupLabel}>Overview</span>
              {overviewItems.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  pathname={pathname}
                  onNavigate={closeMobile}
                />
              ))}
            </div>

            <div className={styles.navGroup}>
              <span className={styles.navGroupLabel}>Manage</span>
              {manageItems.map((item) => (
                <NavLink
                  key={item.label}
                  item={item}
                  pathname={pathname}
                  onNavigate={closeMobile}
                />
              ))}
            </div>

            <div className={styles.navGroup}>
              <span className={styles.navGroupLabel}>Content</span>
              <details
                className={styles.navDetails}
                open={pathname.startsWith("/admin/cms")}
              >
                <summary className={styles.navItem}>
                  <span className={styles.navIcon}>
                    <Globe size={16} />
                  </span>
                  <span className={styles.navLabel}>Website Content</span>
                </summary>
                <div className={styles.submenu}>
                  {Object.entries(modules).map(([key, label]) => {
                    const href = `/admin/cms/${key}`;
                    const active = pathname === href;
                    return (
                      <Link
                        key={key}
                        href={href}
                        className={`${styles.subItem} ${active ? styles.subItemActive : ""}`}
                        onClick={closeMobile}
                      >
                        {label}
                      </Link>
                    );
                  })}
                </div>
              </details>

              <NavLink
                item={{ label: "Profile", href: "/admin/profile", icon: User }}
                pathname={pathname}
                onNavigate={closeMobile}
              />
              <NavLink
                item={{ label: "Settings", href: "/admin/settings", icon: Settings }}
                pathname={pathname}
                onNavigate={closeMobile}
              />
            </div>
          </nav>

          <div className={styles.sidebarFooter}>
            <button
              type="button"
              className={styles.logoutBtn}
              onClick={logoutAndRedirect}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className={styles.mainSection}>
          <AdminTopbar
            onMenuClick={() => setMobileOpen(true)}
            settingsHref="/admin/settings"
          />
          <main className={styles.content}>
            <ContentProtection>{children}</ContentProtection>
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
