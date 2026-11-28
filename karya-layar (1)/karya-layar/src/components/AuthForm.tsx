"use client";
import { useActionState } from "react";
import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";
import { login, register, forgotPassword, type FormState } from "@/app/(auth)/actions";

const init: FormState = {};

function Msg({ s }: { s: FormState }) {
  if (s.error) return <p role="alert" className="border border-red-500/50 p-3 text-sm text-red-400">{s.error}</p>;
  if (s.ok) return <p role="status" className="border border-accent/50 p-3 text-sm text-accent">{s.ok}</p>;
  return null;
}

export function LoginForm({ next }: { next: string }) {
  const [s, action, pending] = useActionState(login, init);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <PasswordInput name="password" label="Kata sandi" autoComplete="current-password" />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-mute">
          <input type="checkbox" name="remember" defaultChecked className="accent-[#C8FF00]" /> Ingat saya
        </label>
        <Link href="/lupa-password" className="text-mute">Lupa kata sandi?</Link>
      </div>
      <Msg s={s} />
      <button disabled={pending} className="btn-accent w-full">{pending ? "Memproses…" : "Masuk"}</button>
      <p className="text-center text-sm text-mute">
        Belum punya akun? <Link href={`/daftar?next=${encodeURIComponent(next)}`} className="text-white underline underline-offset-4">Daftar</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [s, action, pending] = useActionState(register, init);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="full_name" className="label">Nama lengkap</label>
        <input id="full_name" name="full_name" required autoComplete="name" className="field" />
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <PasswordInput name="password" label="Kata sandi (minimal 8 karakter)" autoComplete="new-password" minLength={8} />
      <PasswordInput name="confirm" label="Konfirmasi kata sandi" autoComplete="new-password" minLength={8} />
      <Msg s={s} />
      <button disabled={pending} className="btn-accent w-full">{pending ? "Memproses…" : "Buat akun"}</button>
      <p className="text-center text-sm text-mute">
        Sudah punya akun? <Link href={`/masuk?next=${encodeURIComponent(next)}`} className="text-white underline underline-offset-4">Masuk</Link>
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [s, action, pending] = useActionState(forgotPassword, init);
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="email" className="label">Email akun</label>
        <input id="email" name="email" type="email" required className="field" />
      </div>
      <Msg s={s} />
      <button disabled={pending} className="btn-accent w-full">{pending ? "Mengirim…" : "Kirim tautan reset"}</button>
      <p className="text-center text-sm"><Link href="/masuk" className="text-mute">Kembali ke halaman masuk</Link></p>
    </form>
  );
}
