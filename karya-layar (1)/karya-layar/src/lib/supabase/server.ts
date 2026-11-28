import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Applies the "remember me" choice: when off, auth cookies become session cookies. */
export function applyRemember(options: CookieOptions, remember: boolean): CookieOptions {
  if (remember) return options;
  const { maxAge, expires, ...rest } = options;
  void maxAge;
  void expires;
  return rest;
}

export async function createClient() {
  const cookieStore = await cookies();
  const remember = cookieStore.get("kl_remember")?.value !== "0";
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(list: { name: string; value: string; options: CookieOptions }[]) {
          try {
            list.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, applyRemember(options, remember))
            );
          } catch {
            // Called from a Server Component; middleware refreshes the session instead.
          }
        },
      },
    }
  );
}
