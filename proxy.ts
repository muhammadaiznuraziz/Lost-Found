import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  isSupabaseConfigured,
} from "@/lib/supabase/env";

const AUTH_ROUTES = new Set(["/login", "/registrasi"]);

function isProtectedPath(pathname: string) {
  return (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  );
}

function isNetworkAuthError(error: {
  name?: string;
  message?: string;
  status?: number;
}) {
  return (
    error.name === "AuthRetryableFetchError" ||
    error.name === "AuthUnknownError" ||
    error.status === 0 ||
    /fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|network/i.test(
      error.message ?? "",
    )
  );
}

export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // getClaims() memverifikasi JWT secara lokal bila project memakai asymmetric
  // signing key (tanpa round-trip ke Auth server tiap request). Untuk symmetric
  // key ia otomatis fallback ke server seperti getUser().
  let userId: string | null = null;
  let authUnavailable = false;

  try {
    const { data, error } = await supabase.auth.getClaims();
    userId = data?.claims?.sub ?? null;
    if (!userId && error && isNetworkAuthError(error)) {
      authUnavailable = true;
    }
  } catch {
    authUnavailable = true;
  }

  // Saat jaringan bermasalah, jangan paksa redirect ke /login; biarkan halaman
  // (requireUser/requireAdmin) menangani sesi dan error dengan semestinya.
  if (authUnavailable) {
    return response;
  }

  const { pathname, search } = request.nextUrl;

  if (!userId && isProtectedPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (userId && AUTH_ROUTES.has(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
