"use client";
import { useState } from "react";
import { mediaUrl } from "@/lib/storage";

export default function Gallery({ name, paths }: { name: string; paths: string[] }) {
  const [i, setI] = useState(0);
  if (paths.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-end border border-line bg-surface p-6">
        <span className="font-display text-8xl font-black text-line">{name.slice(0, 2)}</span>
      </div>
    );
  }
  return (
    <div>
      <div className="border border-line bg-surface">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mediaUrl(paths[i])!} alt={`${name}, gambar ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
      </div>
      {paths.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3">
          {paths.map((p, idx) => (
            <li key={p}>
              <button
                onClick={() => setI(idx)}
                aria-label={`Tampilkan gambar ${idx + 1}`}
                aria-current={idx === i}
                className={`block w-full border ${idx === i ? "border-accent" : "border-line"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(p)!} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
