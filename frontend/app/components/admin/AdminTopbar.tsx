"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Bell,
  Menu,
  Settings,
  LogOut,
  ChevronDown,
  CheckCheck,
  ClipboardCheck,
  UserPlus,
  IndianRupee,
  Star,
  Globe,
} from "lucide-react";
import Link from "next/link";
import { logoutAndRedirect } from "@/app/lib/roleAuth";
import styles from "./AdminTopbar.module.css";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "enrollment" | "payment" | "review" | "assignment";
}


const notifIcon: Record<NotificationItem["type"], React.ElementType> = {
  enrollment: UserPlus,
  payment: IndianRupee,
  review: Star,
  assignment: ClipboardCheck,
};

const notifIconColor: Record<NotificationItem["type"], string> = {
  enrollment: "#ff7a00",
  payment: "#4caf50",
  review: "#ffb400",
  assignment: "#2196f3",
};

const pageTitles: [string, string][] = [
  ["/admin/courses", "Courses"],
  ["/admin/free-courses", "Free Courses"],
  ["/admin/students", "Students"],
  ["/admin/instructors", "Instructors"],
  ["/admin/assignments", "Assignments"],
  ["/admin/calendar", "Calendar"],
  ["/admin/payments", "Payments"],
  ["/admin/cms", "Website Content"],
  ["/admin/settings", "Settings"],
  ["/instructor/calendar", "My Calendar"],
  ["/instructor/assignments", "Assignments"],
];

export default function AdminTopbar({
  adminName = "Aym yoga.",
  onMenuClick,
  rootLabel = "Admin",
}: {
  adminName?: string;
  onMenuClick?: () => void;
  rootLabel?: string;
}) {
  const pathname = usePathname();
  const pageTitle =
    pathname === "/admin" || pathname === "/instructor"
      ? "Dashboard"
      : (pageTitles.find(([prefix]) => pathname.startsWith(prefix))?.[1] ??
        rootLabel);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setDropdownOpen(false);
    // Revokes the session on the server, then does a hard redirect to the login page
    await logoutAndRedirect();
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markOneAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <header className={styles.topbar}>
      <button
        type="button"
        className={styles.menuToggle}
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      <div className={styles.pageTitle}>
        <span className={styles.crumb}>{rootLabel}</span>
        <span className={styles.crumbSep}>/</span>
        <span className={styles.crumbCurrent}>{pageTitle}</span>
      </div>

      <div className={styles.spacer} />

      <div className={styles.right}>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.iconBtn}
          aria-label="Open website"
          title="Open website"
        >
          <Globe size={18} />
        </Link>

        <div className={styles.notifWrapper} ref={notifRef}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Notifications"
            aria-haspopup="true"
            aria-expanded={notifOpen}
            onClick={() => setNotifOpen((prev) => !prev)}
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className={styles.badge}>
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className={styles.notifDropdown}>
              <div className={styles.notifHeader}>
                <span className={styles.notifHeaderTitle}>Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className={styles.markAllBtn}
                    onClick={markAllAsRead}
                  >
                    <CheckCheck size={14} />
                    Mark all read
                  </button>
                )}
              </div>

              <div className={styles.notifList}>
                {notifications.length === 0 ? (
                  <div className={styles.notifEmpty}>
                    <Bell size={28} strokeWidth={1.5} />
                    <span>No notifications yet</span>
                  </div>
                ) : (
                  notifications.map((n) => {
                    const Icon = notifIcon[n.type];
                    return (
                      <button
                        type="button"
                        key={n.id}
                        className={`${styles.notifItem} ${
                          !n.read ? styles.notifItemUnread : ""
                        }`}
                        onClick={() => markOneAsRead(n.id)}
                      >
                        <span
                          className={styles.notifIconWrap}
                          style={{
                            background: `${notifIconColor[n.type]}1a`,
                            color: notifIconColor[n.type],
                          }}
                        >
                          <Icon size={16} />
                        </span>
                        <span className={styles.notifBody}>
                          <span className={styles.notifTitle}>{n.title}</span>
                          <span className={styles.notifMessage}>{n.message}</span>
                          <span className={styles.notifTime}>{n.time}</span>
                        </span>
                        {!n.read && <span className={styles.notifDot} />}
                      </button>
                    );
                  })
                )}
              </div>

            </div>
          )}
        </div>

        <div className={styles.divider} />

        <div className={styles.userWrapper} ref={dropdownRef}>
          <button
            type="button"
            className={styles.user}
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
          >
            <div className={styles.avatar}>{adminName.charAt(0)}</div>
            <span className={styles.userName}>{adminName}</span>
            <ChevronDown
              size={16}
              className={`${styles.chevron} ${dropdownOpen ? styles.chevronOpen : ""}`}
            />
          </button>

          {dropdownOpen && (
            <div className={styles.dropdown}>
              <Link
                href="/admin/settings"
                className={styles.dropdownItem}
                onClick={() => setDropdownOpen(false)}
              >
                <Settings size={16} />
                <span>Settings</span>
              </Link>

              <div className={styles.dropdownDivider} />
              <button type="button" className={styles.dropdownItem} onClick={handleLogout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}