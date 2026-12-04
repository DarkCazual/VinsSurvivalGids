import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/h1", "/h2", "/h3", "/h5", "/huisstijl"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next({ request });
  }

  // Snelle optimistische check: als de sessie-cookie ontbreekt, direct doorsturen naar /login.
  // De volledige cryptografische verificatie gebeurt in de Server Component / API route.
  const hasSession = Boolean(request.cookies.get("vsg_session")?.value);
  if (!hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next({ request });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
