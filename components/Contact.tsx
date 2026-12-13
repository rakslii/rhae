"use client";

import { useRef } from "react";
import { about, profile } from "@/lib/config";
import { Reveal, Words } from "./Reveal";

export default function Contact() {
  const btn = useRef<HTMLAnchorElement>(null);

  const move = (e: React.PointerEvent) => {
    const el = btn.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
    el.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const reset = () => {
    if (btn.current) btn.current.style.transform = "";
  };

  return (
    <section id="contact" className="contact" data-track="Outro · Kontak">
      <div className="wrap">
        <Reveal>
          <p className="kicker">Outro</p>
        </Reveal>
        <Reveal>
          <p className="contact__about">{about.text}</p>
        </Reveal>
        <Words text="Yuk bikin sesuatu yang berisik." className="h2 h2--xl" />
        <div className="contact__row" onPointerMove={move} onPointerLeave={reset}>
          <a ref={btn} className="magnet" href={profile.instagramUrl} target="_blank" rel="noopener noreferrer" data-cursor="Kirim">
            {profile.instagramHandle}
          </a>
        </div>
        <p className="footer">© 2026 {profile.name}</p>
      </div>
    </section>
  );
}