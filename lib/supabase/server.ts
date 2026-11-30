import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnvironment } from "./env";
import type { Database } from "./types";

export function createProxyClient(request: NextRequest) {
  const environment = getSupabaseEnvironment();
  if (!environment) {
    throw new Error("Variáveis de ambiente do Supabase não configuradas.");
  }

  let response = NextResponse.next({ request });
  const refreshedCookies: Array<{
    name: string;
    value: string;
    options?: Parameters<typeof response.cookies.set>[2];
  }> = [];
  const cacheHeaders: Record<string, string> = {};

  const client = createServerClient<Database>(
    environment.url,
    environment.publishableKey,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          refreshedCookies.splice(0, refreshedCookies.length, ...cookiesToSet);
          Object.assign(cacheHeaders, headers);
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
          for (const [name, value] of Object.entries(headers)) {
            response.headers.set(name, value);
          }
        },
      },
    },
  );

  function copyAuthResponse(target: NextResponse) {
    refreshedCookies.forEach(({ name, value, options }) => {
      target.cookies.set(name, value, options);
    });
    for (const [name, value] of Object.entries(cacheHeaders)) {
      target.headers.set(name, value);
    }
    return target;
  }

  return { client, getResponse: () => response, copyAuthResponse };
}
