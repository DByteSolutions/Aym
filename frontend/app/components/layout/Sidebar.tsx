"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Video,
  PlayCircle,
  FileText,
  ClipboardList,
  Calendar,
  User,
  LogOut,
  X,
  Sparkles,
} from "lucide-react";
import { logoutAndRedirect } from "@/app/lib/roleAuth";
import styles from "./Sidebar.module.css";

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
};

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/studentdashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Learn",
    items: [
      { label: "Live Classes", href: "/studentdashboard/live-classes", icon: Video },
      { label: "Recorded Classes", href: "/studentdashboard/recorded-classes", icon: PlayCircle },
      { label: "Notes", href: "/studentdashboard/notes", icon: FileText },
      { label: "Assignments", href: "/studentdashboard/assignments", icon: ClipboardList },
    ],
  },
  {
    label: "General",
    items: [
      { label: "Calendar", href: "/studentdashboard/calendar", icon: Calendar },
      { label: "Profile", href: "/studentdashboard/profile", icon: User },
      { label: "More Courses", href: "/all-courses", icon: BookOpen },
    ],
  },
];

function isActive(pathname: string, href: string) {
  return href === "/studentdashboard"
    ? pathname === "/studentdashboard"
    : pathname.startsWith(href);
}

export default function Sidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {isOpen && (
        <div className={styles.overlay} onClick={onClose} aria-hidden="true" />
      )}

      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
        <div className={styles.sidebarHeader}>
          <Link href="/studentdashboard" className={styles.brand} onClick={onClose}>
            <span className={styles.brandMark}>
              <Sparkles size={15} />
            </span>
            <span className={styles.brandText}>
              <span className={styles.brandTitle}>AYM Student</span>
              <span className={styles.brandSub}>Yoga School</span>
            </span>
          </Link>
          <button
            className={styles.closeToggle}
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.nav}>
          {navGroups.map((group) => (
            <div key={group.label} className={styles.navGroup}>
              <span className={styles.navGroupLabel}>{group.label}</span>
              {group.items.map(({ label, href, icon: Icon }) => {
                const active = isActive(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`${styles.navItem} ${active ? styles.active : ""}`}
                    onClick={onClose}
                  >
                    <span className={`${styles.navIcon} ${active ? styles.navIconActive : ""}`}>
                      <Icon size={16} />
                    </span>
                    <span className={styles.navLabel}>{label}</span>
                    {active && <span className={styles.navIndicator} />}
                  </Link>
                );
              })}
            </div>
          ))}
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
    </>
  );
}
