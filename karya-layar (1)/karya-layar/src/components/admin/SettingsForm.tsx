"use client";
import { useActionState } from "react";
import { saveSettings, type ActionResult } from "@/app/admin/actions";

const fields = [
  { k: "whatsapp", l: "WhatsApp (angka dengan kode negara)", p: "6281234567890" },
  { k: "email", l: "Email", p: "halo@karyalayar.id" },
  { k: "instagram", l: "URL Instagram", p: "https://instagram.com/…" },
  { k: "behance", l: "URL Behance", p: "https://behance.net/…" },
  { k: "dribbble", l: "URL Dribbble", p: "https://dribbble.com/…" },
];

export default function SettingsForm({ values }: { values: Record<string, string> }) {
  const [s, action, pending] = useActionState<ActionResult, FormData>(saveSettings, {});
  return (
    <form action={action} className="max-w-lg space-y-5">
      {fields.map((f) => (
        <div key={f.k}>
          <label className="label" htmlFor={f.k}>{f.l}</label>
          <input id={f.k} name={f.k} defaultValue={values[f.k] ?? ""} placeholder={f.p} className="field" />
        </div>
      ))}
      {s.error && <p role="alert" className="border border-red-500 p-3 text-sm text-red-400">{s.error}</p>}
      {s.ok && <p role="status" className="border border-accent p-3 text-sm text-accent">{s.ok}</p>}
      <button disabled={pending} className="btn-accent">{pending ? "Menyimpan…" : "Simpan pengaturan"}</button>
    </form>
  );
}
