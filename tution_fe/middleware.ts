import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_ROLE, AUTH_COOKIE_STATUS } from "@/lib/auth";

const protectedPrefixes = ["/admin", "/student", "/teacher"];
const authOnlyPages = ["/login", "/register", "/forgot-password", "/reset-password"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthPage = authOnlyPages.some((page) => pathname.startsWith(page));
  const isProtected = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (isAuthPage) {
    const token = request.cookies.get("access_token")?.value;
    const role = request.cookies.get(AUTH_COOKIE_ROLE)?.value;
    const status = request.cookies.get(AUTH_COOKIE_STATUS)?.value;

    if (token && role) {
      if (role === "student" && status !== "approved") {
        return NextResponse.redirect(new URL("/pending-approval", request.url));
      }

      return NextResponse.redirect(new URL(`/${role}/dashboard`, request.url));
    }
  }

  if (!isProtected) {
    return NextResponse.next();
  }

  const token = request.cookies.get("access_token")?.value;
  const role = request.cookies.get(AUTH_COOKIE_ROLE)?.value;
  const status = request.cookies.get(AUTH_COOKIE_STATUS)?.value;

  if (!token || !role) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  if (role === "student" && status !== "approved") {
    return NextResponse.redirect(new URL("/pending-approval", request.url));
  }

  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL(`/${role}/dashboard`, request.url));
  }

  if (pathname.startsWith("/student") && role !== "student") {
    return NextResponse.redirect(new URL(`/${role}/dashboard`, request.url));
  }

  if (pathname.startsWith("/teacher") && role !== "teacher") {
    return NextResponse.redirect(new URL(`/${role}/dashboard`, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/student/:path*", "/teacher/:path*", "/login", "/register", "/forgot-password", "/reset-password"],
};