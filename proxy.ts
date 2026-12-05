import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Routes that require any logged-in user.
const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/curator", "/create"];
// Routes a logged-in user should not see again (they already have a session).
const AUTH_PAGES = ["/login", "/register"];

// This is only the FIRST, optimistic check (it only reads the session from
// the cookie, no database call — see Next.js's Proxy guide). Every protected
// Server Action and Route Handler re-checks the session and role itself.
export default auth((request) => {
  const { pathname } = request.nextUrl;
  const session = request.auth;
  const isLoggedIn = !!session;
  const role = session?.user?.role;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", request.nextUrl);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
  }

  if (pathname.startsWith("/admin") && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/forbidden", request.nextUrl));
  }

  if (pathname.startsWith("/curator") && role !== "CURATOR" && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/forbidden", request.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Run on every page except static assets, images and the auth API routes
  // (Auth.js's own /api/auth/* endpoints must stay reachable).
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|images/).*)"],
};
