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
  LogOut,
  X,
  Globe,
} from "lucide-react";
import {modules} from "./cms/modules";
import RoleGuard from "@/app/components/auth/RoleGuard";
import { logoutAndRedirect } from "@/app/lib/roleAuth";
import AdminTopbar from "@/app/components/admin/AdminTopbar";
import styles from "./layout.module.css";

const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Courses", href: "/admin/courses", icon: BookOpen },
  { label: "Free Courses", href: "/admin/free-courses", icon: Gift },
  { label: "Students", href: "/admin/students", icon: Users },
  { label: "Instructors", href: "/admin/instructors", icon: GraduationCap },
  { label: "Assignments", href: "/admin/assignments", icon: ClipboardList },
  { label: "Calendar", href: "/admin/calendar", icon: CalendarDays },
  { label: "Payments", href: "/admin/payments", icon: Wallet },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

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
            <span className={styles.logo}>AYM Admin</span>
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
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`${styles.navItem} ${isActive ? styles.navActive : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <details open={pathname.startsWith("/admin/cms")}>
              <summary className={styles.navItem} style={{ cursor: "pointer" }}>
                <Globe size={18} />
                <span>Website Content</span>
              </summary>
              <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 4 }}>
                {Object.entries(modules).map(([key, label]) => {
                  const href = `/admin/cms/${key}`;
                  const active = pathname === href;
                  return (
                    <Link
                      key={key}
                      href={href}
                      className={`${styles.navItem} ${active ? styles.navActive : ""}`}
                      style={{ fontSize: 13, paddingLeft: 24, paddingTop: 7, paddingBottom: 7 }}
                      onClick={() => setMobileOpen(false)}
                    >
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            </details>
            {/* Logout */}
            <button
              type="button"
              className={styles.navItem}
              onClick={logoutAndRedirect}
              style={{
                background: "none",
                border: "none",
                width: "100%",
                textAlign: "left",
                cursor: "pointer",
                font: "inherit",
              }}
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        <div className={styles.mainSection}>
          <AdminTopbar onMenuClick={() => setMobileOpen(true)} />
          <main className={styles.content}>{children}</main>
        </div>
      </div>
    </RoleGuard>
  );
}