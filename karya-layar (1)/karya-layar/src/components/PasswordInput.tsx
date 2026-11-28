"use client";
import { useState } from "react";

export default function PasswordInput(props: { name: string; id?: string; label: string; autoComplete?: string; minLength?: number }) {
  const [show, setShow] = useState(false);
  const id = props.id ?? props.name;
  return (
    <div>
      <label htmlFor={id} className="label">{props.label}</label>
      <div className="relative">
        <input
          id={id}
          name={props.name}
          type={show ? "text" : "password"}
          required
          minLength={props.minLength}
          autoComplete={props.autoComplete}
          className="field pr-20"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-pressed={show}
          className="absolute inset-y-0 right-0 px-3 text-xs text-mute"
        >
          {show ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>
    </div>
  );
}
