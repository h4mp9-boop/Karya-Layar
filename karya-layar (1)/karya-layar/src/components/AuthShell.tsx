export default function AuthShell({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <div className="wrap grid min-h-[70vh] gap-12 py-16 md:grid-cols-12 md:py-24">
      <div className="md:col-span-6">
        <h1 className="h-display text-5xl md:text-7xl">{title}</h1>
        {lead && <p className="mt-6 max-w-sm text-mute">{lead}</p>}
      </div>
      <div className="md:col-span-5 md:col-start-8">{children}</div>
    </div>
  );
}
