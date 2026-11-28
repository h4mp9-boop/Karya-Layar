import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getUserProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null as Profile | null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { user, profile: (profile as Profile | null) };
}

export async function requireUser(next = "/akun") {
  const { user, profile } = await getUserProfile();
  if (!user) redirect(`/masuk?next=${encodeURIComponent(next)}`);
  return { user, profile: profile! };
}

/** Authoritative admin check. Call at the top of every admin page and server action. */
export async function requireAdmin() {
  const { user, profile } = await getUserProfile();
  if (!user) redirect("/masuk?next=/admin");
  if (profile?.role !== "admin") redirect("/akun");
  return { user, profile: profile! };
}
