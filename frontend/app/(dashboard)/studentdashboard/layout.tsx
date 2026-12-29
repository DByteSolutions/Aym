"use client";

import { useState, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import RoleGuard from "@/app/components/auth/RoleGuard";
import Sidebar from "@/app/components/layout/Sidebar";
import Topbar from "@/app/components/layout/Topbar";
import ContentProtection from "@/app/components/protection/ContentProtection";
import styles from "./layout.module.css";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  // Close the drawer whenever the route changes
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  return (
    <RoleGuard allow="user">
      <div className={styles.wrapper}>
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        <div className={styles.mainSection}>
          <Topbar onMenuClick={() => setIsSidebarOpen(true)} />
          <main className={styles.content}>
            <ContentProtection>{children}</ContentProtection>
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}