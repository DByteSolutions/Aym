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
  HelpCircle,
  Users,
  Calendar,
  Award,
  X,
} from "lucide-react";
import styles from "./Sidebar.module.css";

const navItems = [
  // { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Dashboard", href: "/studentdashboard", icon: BookOpen },
  { label: "Live Classes", href: "/studentdashboard/live-classes", icon: Video },
  { label: "Recorded Classes", href: "/studentdashboard/recorded-classes", icon: PlayCircle },
  { label: "Notes", href: "/studentdashboard/notes", icon: FileText },
  { label: "Assignments", href: "/studentdashboard/assignments", icon: ClipboardList },
  { label: "Calendar", href: "/studentdashboard/calendar", icon: Calendar },
  { label: "More Courses", href: "/", icon: HelpCircle },
  // { label: "Community", href: "/community", icon: Users },
  
  // { label: "My Certificates", href: "/my-certificates", icon: Award },
];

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
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🪷</span>
          <div>
            <div className={styles.logoTitle}>AYM</div>
            <div className={styles.logoSubtitle}>YOGA SCHOOL</div>
          </div>
          <button
            className={styles.closeToggle}
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.nav}>
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`${styles.navItem} ${active ? styles.active : ""}`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
