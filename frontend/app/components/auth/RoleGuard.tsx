"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  api,
  DASHBOARD_PATH,
  LOGOUT_EVENT,
  LOGOUT_STORAGE_KEY,
  type AuthUser,
  type Role,
} from "@/app/lib/roleAuth";

interface RoleGuardProps {
  allow: Role | Role[];
  children: ReactNode;
}

type Status = "checking" | "allowed" | "signedOut" | "error";

const centered: CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 12,
  fontSize: 14,
  color: "#4b5563",
};

export default function RoleGuard({ allow, children }: RoleGuardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("checking");
  const signedOut = useRef(false);

  // Stable string so the callback does not change on every render
  const allowedKey = Array.isArray(allow) ? allow.join(",") : allow;

  const verify = useCallback(
    async (silent = false) => {
      if (signedOut.current) return;

      const res = await api<{ user?: AuthUser }>("/auth/me");
      if (signedOut.current) return;

      // Not logged in, or the session was revoked by a logout
      if (res.status === 401 || res.status === 403) {
        setStatus("checking");
        router.replace("/auth/login");
        return;
      }

      // Network or server problem: never kick the user out on a silent re-check
      if (!res.ok || !res.data.user) {
        if (!silent) setStatus("error");
        return;
      }

      const user = res.data.user;

      // Logged in with a different role: send them to their own dashboard
      if (!allowedKey.split(",").includes(user.role)) {
        setStatus("checking");
        router.replace(DASHBOARD_PATH[user.role] ?? "/auth/login");
        return;
      }

      setStatus("allowed");
    },
    [allowedKey, router]
  );

  useEffect(() => {
    verify();

    // Logout clicked in this tab: hide everything immediately
    const onLogout = () => {
      signedOut.current = true;
      setStatus("signedOut");
    };

    // Logout happened in another tab
    const onStorage = (e: StorageEvent) => {
      if (e.key !== LOGOUT_STORAGE_KEY) return;
      signedOut.current = true;
      setStatus("signedOut");
      router.replace("/auth/login");
    };

    // Back/forward cache restore: the page comes back frozen, so check the server again
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      signedOut.current = false;
      setStatus("checking");
      verify();
    };

    // Returning to the tab
    const onVisibility = () => {
      if (document.visibilityState === "visible") verify(true);
    };

    window.addEventListener(LOGOUT_EVENT, onLogout);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener(LOGOUT_EVENT, onLogout);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [verify, router]);

  if (status === "allowed") return <>{children}</>;

  if (status === "error") {
    return (
      <div style={centered}>
        <span>Could not verify your session.</span>
        <button type="button" onClick={() => verify()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={centered} role="status" aria-live="polite">
      {status === "signedOut" ? "Signing out…" : "Checking your session…"}
    </div>
  );
}