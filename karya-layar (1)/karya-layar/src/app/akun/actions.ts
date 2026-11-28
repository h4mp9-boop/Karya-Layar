"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import type { FormState } from "@/app/(auth)/actions";

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const { user } = await requireUser("/akun/profil");
  const full_name = String(fd.get("full_name") ?? "").trim();
  if (full_name.length < 2 || full_name.length > 100) return { error: "Nama lengkap harus 2 sampai 100 karakter." };

  const supabase = await createClient();
  // RLS + column grant: only the user's own full_name can change. Role can never be changed from here.
  const { error } = await supabase.from("profiles").update({ full_name }).eq("id", user.id);
  if (error) return { error: "Profil belum tersimpan. Coba lagi." };
  await supabase.auth.updateUser({ data: { full_name } });
  revalidatePath("/akun", "layout");
  return { ok: "Profil tersimpan." };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("/akun/ubah-password");
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8 || password.length > 72) return { error: "Kata sandi baru minimal 8 karakter." };
  if (password !== confirm) return { error: "Konfirmasi kata sandi tidak cocok." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Kata sandi belum berubah. Coba lagi." };
  return { ok: "Kata sandi berhasil diubah." };
}
