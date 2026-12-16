import { NextResponse, type NextRequest } from "next/server";

type Role = "user" | "instructor" | "admin";

const ROLE_HOME: Record<Role, string> = {
  user: "/studentdashboard",
  instructor: "/instructor",
  admin: "/admin",
};

// Each protected area and the only role allowed inside it
const PROTECTED: { prefix: string; role: Role }[] = [
  { prefix: "/admin", role: "admin" },
  { prefix: "/instructor", role: "instructor" },
  { prefix: "/studentdashboard", role: "user" },
];

// Reads the role from the JWT payload. The signature is NOT verified here:
// this is only used to route the user. The backend verifies every API call.
function readRole(token: string): Role | null {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const { role, exp } = JSON.parse(json);
    if (exp && exp * 1000 < Date.now()) return null;
    return role === "admin" || role === "instructor" || role === "user" ? role : null;
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const rule = PROTECTED.find(
    (r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`)
  );
  if (!rule) return NextResponse.next();

  const token = req.cookies.get("aym_token")?.value;
  const role = token ? readRole(token) : null;

  // Not logged in
  if (!role) {
    const url = req.nextUrl.clone();
    url.pathname = "/auth/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Logged in, but trying to open another role's area
  if (role !== rule.role) {
    const url = req.nextUrl.clone();
    url.pathname = ROLE_HOME[role];
    url.search = "";
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  res.headers.set("Cache-Control", "no-store, max-age=0, must-revalidate");
  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/instructor/:path*", "/studentdashboard/:path*"],
};