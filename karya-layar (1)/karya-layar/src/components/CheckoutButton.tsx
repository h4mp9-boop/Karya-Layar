"use client";
import { useActionState } from "react";
import { createCheckout, type CheckoutState } from "@/app/checkout/[slug]/actions";

export default function CheckoutButton({ slug }: { slug: string }) {
  const [s, action, pending] = useActionState<CheckoutState, FormData>(createCheckout, {});
  return (
    <form action={action}>
      <input type="hidden" name="slug" value={slug} />
      {s.error && <p role="alert" className="mb-4 border border-red-500 p-3 text-sm text-red-400">{s.error}</p>}
      <button disabled={pending} className="btn-accent w-full">{pending ? "Mengarahkan ke pembayaran…" : "Konfirmasi dan bayar"}</button>
    </form>
  );
}
