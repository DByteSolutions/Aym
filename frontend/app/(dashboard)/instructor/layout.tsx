"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  LogOut,
  X,
} from "lucide-react";
import RoleGuard from "@/app/components/auth/RoleGuard";
import { logoutAndRedirect } from "@/app/lib/roleAuth";
import AdminTopbar from "@/app/components/admin/AdminTopbar";
import styles from "../admin/layout.module.css";

const navItems = [
  { label: "Dashboard", href: "/instructor", icon: LayoutDashboard },
  { label: "My Calendar", href: "/instructor/calendar", icon: CalendarDays },
  { label: "Assignments", href: "/instructor/assignments", icon: ClipboardList },
];

export default function InstructorLayout({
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
            <span className={styles.logo}>AYM Instructor</span>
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
                item.href === "/instructor"
                  ? pathname === "/instructor"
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