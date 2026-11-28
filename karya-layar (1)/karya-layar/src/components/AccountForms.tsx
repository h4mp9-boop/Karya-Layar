"use client";
import { useActionState } from "react";
import PasswordInput from "@/components/PasswordInput";
import { updateProfile, changePassword } from "@/app/akun/actions";
import type { FormState } from "@/app/(auth)/actions";

function Msg({ s }: { s: FormState }) {
  if (s.error) return <p role="alert" className="border border-red-500 p-3 text-sm text-red-400">{s.error}</p>;
  if (s.ok) return <p role="status" className="border border-accent p-3 text-sm text-accent">{s.ok}</p>;
  return null;
}

export function ProfileForm({ fullName, email }: { fullName: string; email: string }) {
  const [s, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="max-w-md space-y-5">
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" value={email} disabled className="field opacity-60" readOnly />
      </div>
      <div>
        <label htmlFor="full_name" className="label">Nama lengkap</label>
        <input id="full_name" name="full_name" defaultValue={fullName} required className="field" />
      </div>
      <Msg s={s} />
      <button disabled={pending} className="btn-accent">{pending ? "Menyimpan…" : "Simpan perubahan"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [s, action, pending] = useActionState<FormState, FormData>(changePassword, {});
  return (
    <form action={action} className="max-w-md space-y-5">
      <PasswordInput name="password" label="Kata sandi baru (minimal 8 karakter)" autoComplete="new-password" minLength={8} />
      <PasswordInput name="confirm" label="Konfirmasi kata sandi baru" autoComplete="new-password" minLength={8} />
      <Msg s={s} />
      <button disabled={pending} className="btn-accent">{pending ? "Menyimpan…" : "Ubah kata sandi"}</button>
    </form>
  );
}
