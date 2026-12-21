"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  Bell,
  Menu,
  ShoppingCart,
  User,
  LogOut,
  ChevronDown,
  CheckCheck,
  BookOpen,
  ClipboardCheck,
  CalendarClock,
  Megaphone,
  Globe,
} from "lucide-react";
import Link from "next/link";
import { useCart } from "@/app/context/CartContext";
import { logoutAndRedirect } from "@/app/lib/roleAuth";
import styles from "./Topbar.module.css";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "assignment" | "class" | "announcement" | "course";
}

const dummyNotifications: NotificationItem[] = [
  {
    id: "1",
    title: "Assignment Reviewed",
    message: "Your \"Module 3 Reflection\" has been graded.",
    time: "10 min ago",
    read: false,
    type: "assignment",
  },
  {
    id: "2",
    title: "Live Class Starting Soon",
    message: "\"Anatomy Basics\" Q&A starts in 30 minutes.",
    time: "45 min ago",
    read: false,
    type: "class",
  },
  {
    id: "3",
    title: "New Announcement",
    message: "Batch schedule updated for 200 Hour YTT.",
    time: "2 hours ago",
    read: true,
    type: "announcement",
  },
  {
    id: "4",
    title: "Course Unlocked",
    message: "\"Module 4: Pranayama\" is now available.",
    time: "1 day ago",
    read: true,
    type: "course",
  },
];

const notificationIcon: Record<NotificationItem["type"], React.ElementType> = {
  assignment: ClipboardCheck,
  class: CalendarClock,
  announcement: Megaphone,
  course: BookOpen,
};

const notificationIconColor: Record<NotificationItem["type"], string> = {
  assignment: "#4caf50",
  class: "#2196f3",
  announcement: "#ff7a00",
  course: "#9c27b0",
};

const pageTitles: [string, string][] = [
  ["/studentdashboard/live-classes", "Live Classes"],
  ["/studentdashboard/recorded-classes", "Recorded Classes"],
  ["/studentdashboard/notes", "Notes"],
  ["/studentdashboard/assignments", "Assignments"],
  ["/studentdashboard/calendar", "Calendar"],
  ["/studentdashboard/profile", "Profile"],
  ["/studentdashboard/course-description", "Course"],
  ["/studentdashboard/learn", "Course"],
  ["/studentdashboard/main-dashboard", "Dashboard"],
];

export default function Topbar({
  userName = "Aym yoga.",
  onMenuClick,
}: {
  userName?: string;
  onMenuClick?: () => void;
}) {
  const pathname = usePathname();
  const pageTitle =
    pathname === "/studentdashboard"
      ? "Dashboard"
      : (pageTitles.find(([prefix]) => pathname.startsWith(prefix))?.[1] ??
        "Dashboard");
  const { totalItems, toggleCart } = useCart();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(dummyNotifications);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Close both dropdowns when clicking outside of them
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(e.target as Node)
      ) {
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
        className={styles.menuToggle}
        onClick={onMenuClick}
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      <div className={styles.pageTitle}>
        <span className={styles.crumb}>My Learning</span>
        <span className={styles.crumbSep}>/</span>
        <span className={styles.crumbCurrent}>{pageTitle}</span>
      </div>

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
                    const Icon = notificationIcon[n.type];
                    return (
                      <button
                        key={n.id}
                        className={`${styles.notifItem} ${
                          !n.read ? styles.notifItemUnread : ""
                        }`}
                        onClick={() => markOneAsRead(n.id)}
                      >
                        <span
                          className={styles.notifIconWrap}
                          style={{
                            background: `${notificationIconColor[n.type]}1a`,
                            color: notificationIconColor[n.type],
                          }}
                        >
                          <Icon size={16} />
                        </span>
                        <span className={styles.notifBody}>
                          <span className={styles.notifTitle}>{n.title}</span>
                          <span className={styles.notifMessage}>
                            {n.message}
                          </span>
                          <span className={styles.notifTime}>{n.time}</span>
                        </span>
                        {!n.read && <span className={styles.notifDot} />}
                      </button>
                    );
                  })
                )}
              </div>

              <div className={styles.notifFooter}>
                <Link
                  href="/studentdashboard/notifications"
                  className={styles.notifViewAll}
                  onClick={() => setNotifOpen(false)}
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        <button
          className={styles.iconBtn}
          aria-label="Open cart"
          onClick={toggleCart}
        >
          <ShoppingCart size={19} />
          {totalItems > 0 && (
            <span className={styles.badge}>
              {totalItems > 9 ? "9+" : totalItems}
            </span>
          )}
        </button>

        <div className={styles.divider} />

        <div className={styles.userWrapper} ref={dropdownRef}>
          <button
            className={styles.user}
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-haspopup="true"
            aria-expanded={dropdownOpen}
          >
            <div className={styles.avatar}>{userName.charAt(0)}</div>
            <span className={styles.userName}>{userName}</span>
            <ChevronDown
              size={16}
              className={`${styles.chevron} ${dropdownOpen ? styles.chevronOpen : ""}`}
            />
          </button>

          {dropdownOpen && (
            <div className={styles.dropdown}>
              <Link
                href="/studentdashboard/profile"
                className={styles.dropdownItem}
                onClick={() => setDropdownOpen(false)}
              >
                <User size={16} />
                <span>Profile</span>
              </Link>

              <div className={styles.dropdownDivider} />
              <button className={styles.dropdownItem} onClick={handleLogout}>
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