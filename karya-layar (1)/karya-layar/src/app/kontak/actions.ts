"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { contactSchema } from "@/lib/validation";

export type ContactState = { error?: string; ok?: string };

export async function sendMessage(_: ContactState, fd: FormData): Promise<ContactState> {
  // Honeypot: bots fill hidden fields.
  if (fd.get("website")) return { ok: "Pesan terkirim. Terima kasih!" };

  const parsed = contactSchema.safeParse({ name: fd.get("name"), email: fd.get("email"), message: fd.get("message") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await createAdminClient().from("contact_messages").insert(parsed.data);
  if (error) return { error: "Pesan belum terkirim. Coba lagi atau hubungi lewat WhatsApp." };
  return { ok: "Pesan terkirim. Kami balas dalam 1 sampai 2 hari kerja." };
}
