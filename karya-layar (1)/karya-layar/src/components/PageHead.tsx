export default function PageHead({ title, lead }: { title: string; lead?: string }) {
  return (
    <section className="border-b border-line">
      <div className="wrap py-12 md:py-16">
        <h1 className="h1">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg text-mute">{lead}</p>}
      </div>
    </section>
  );
}
