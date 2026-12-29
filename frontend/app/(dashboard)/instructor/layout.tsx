"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  User,
  BookOpen,
  Users,
  Video,
  LogOut,
  X,
  Sparkles,
} from "lucide-react";
import RoleGuard from "@/app/components/auth/RoleGuard";
import { logoutAndRedirect } from "@/app/lib/roleAuth";
import AdminTopbar from "@/app/components/admin/AdminTopbar";
import ContentProtection from "@/app/components/protection/ContentProtection";
import styles from "../admin/layout.module.css";

const navItems = [
  { label: "Dashboard", href: "/instructor", icon: LayoutDashboard },
  { label: "My Courses", href: "/instructor/courses", icon: BookOpen },
  { label: "My Students", href: "/instructor/students", icon: Users },
  { label: "Start Live Class", href: "/instructor/calendar?new=1", icon: Video },
  { label: "My Calendar", href: "/instructor/calendar", icon: CalendarDays },
  { label: "Assignments", href: "/instructor/assignments", icon: ClipboardList },
  { label: "Profile", href: "/instructor/profile", icon: User },
];

export default function InstructorLayout({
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
    <RoleGuard allow="instructor">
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
            <Link href="/instructor" className={styles.brand} onClick={closeMobile}>
              <span className={styles.brandMark}>
                <Sparkles size={15} />
              </span>
              <span className={styles.brandText}>
                <span className={styles.brandTitle}>AYM Instructor</span>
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
              <span className={styles.navGroupLabel}>Workspace</span>
              {navItems.map((item) => {
                const Icon = item.icon;
                const path = item.href.split("?")[0];
                const active =
                  path === "/instructor"
                    ? pathname === "/instructor"
                    : pathname.startsWith(path);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`${styles.navItem} ${active ? styles.navActive : ""}`}
                    onClick={closeMobile}
                  >
                    <span className={`${styles.navIcon} ${active ? styles.navIconActive : ""}`}>
                      <Icon size={16} />
                    </span>
                    <span className={styles.navLabel}>{item.label}</span>
                    {active && <span className={styles.navIndicator} />}
                  </Link>
                );
              })}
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
            rootLabel="Instructor"
            profileHref="/instructor/profile"
          />
          <main className={styles.content}>
            <ContentProtection>{children}</ContentProtection>
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
