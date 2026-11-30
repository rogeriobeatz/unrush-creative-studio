import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnvironment } from "@/lib/supabase/env";
import { createProxyClient } from "@/lib/supabase/server";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const environment = getSupabaseEnvironment();

  if (!environment) {
    if (pathname === "/setup") return NextResponse.next();
    return NextResponse.redirect(new URL("/setup", request.url));
  }

  const { client, getResponse, copyAuthResponse } = createProxyClient(request);
  const { data, error } = await client.auth.getClaims();
  if (error) throw error;

  const authenticated = Boolean(data?.claims?.sub);
  if (pathname === "/setup") {
    return copyAuthResponse(
      NextResponse.redirect(new URL(authenticated ? "/" : "/login", request.url)),
    );
  }
  if (pathname === "/login" && authenticated) {
    return copyAuthResponse(NextResponse.redirect(new URL("/", request.url)));
  }
  if (pathname !== "/login" && !authenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return copyAuthResponse(NextResponse.redirect(loginUrl));
  }

  return getResponse();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
