import { statusLabel } from "@/lib/format";

export default function StatusBadge({ status }: { status: string }) {
  const cls = status === "paid" ? "badge-ok" : status === "failed" || status === "cancelled" ? "badge-bad" : "badge";
  return <span className={cls}>{statusLabel[status] ?? status}</span>;
}
