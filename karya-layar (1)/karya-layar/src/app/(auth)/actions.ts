"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, registerSchema } from "@/lib/validation";

export type FormState = { error?: string; ok?: string; fields?: Record<string, string> };

const safeNext = (n: FormDataEntryValue | null) => {
  const s = typeof n === "string" ? n : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") ? s : "/akun";
};

async function siteUrl() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const remember = fd.get("remember") === "on";
  const jar = await cookies();
  // Must be set before signIn so the auth cookies written next honor it.
  jar.set("kl_remember", remember ? "1" : "0", { path: "/", sameSite: "lax", httpOnly: true, maxAge: remember ? 60 * 60 * 24 * 365 : undefined });

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email atau kata sandi salah." };

  redirect(safeNext(fd.get("next")));
}

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    full_name: fd.get("full_name"),
    email: fd.get("email"),
    password: fd.get("password"),
    confirm: fd.get("confirm"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.full_name },
      emailRedirectTo: `${await siteUrl()}/auth/callback?next=/akun`,
    },
  });
  if (error) return { error: error.message.includes("registered") ? "Email ini sudah terdaftar." : "Pendaftaran gagal. Coba lagi." };

  // If email confirmation is ON there is no session yet.
  if (!data.session) return { ok: "Akun dibuat. Cek email kamu untuk konfirmasi, lalu masuk." };
  redirect(safeNext(fd.get("next")));
}

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Email tidak valid." };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteUrl()}/auth/callback?next=/akun/ubah-password`,
  });
  // Same answer whether or not the email exists (no account enumeration).
  return { ok: "Jika email terdaftar, tautan reset kata sandi sudah dikirim." };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
