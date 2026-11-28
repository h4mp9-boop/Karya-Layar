"use client";
import { useActionState } from "react";
import { sendMessage, type ContactState } from "@/app/kontak/actions";

export default function ContactForm() {
  const [s, action, pending] = useActionState<ContactState, FormData>(sendMessage, {});
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="name" className="label">Nama</label>
        <input id="name" name="name" required autoComplete="name" className="field" />
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="message" className="label">Pesan</label>
        <textarea id="message" name="message" required rows={6} minLength={10} className="field" />
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {s.error && <p role="alert" className="border border-red-500 p-3 text-sm text-red-400">{s.error}</p>}
      {s.ok && <p role="status" className="border border-accent p-3 text-sm text-accent">{s.ok}</p>}
      <button disabled={pending} className="btn-accent">{pending ? "Mengirim…" : "Kirim pesan"}</button>
    </form>
  );
}
