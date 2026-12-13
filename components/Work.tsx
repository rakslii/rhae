"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/lib/config";
import { Reveal, Words } from "./Reveal";

type Project = (typeof projects)[number];

function Sleeve({ p, className = "" }: { p: Project; className?: string }) {
  return (
    <div className={`sleeve ${className}`} style={{ "--c1": p.colors[0], "--c2": p.colors[1] } as React.CSSProperties}>
      <div className="sleeve__disc" />
      <div className="sleeve__cover">
        <span>{p.title}</span>
        <small>{p.year}</small>
      </div>
    </div>
  );
}

export default function Work() {
  const [active, setActive] = useState<number | null>(null);
  const float = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = float.current!;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      const rot = Math.max(-8, Math.min(8, (tx - x) * 0.08));
      el.style.transform = `translate3d(${x + 28}px,${y - 150}px,0) rotate(${rot}deg)`;
    };
    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section id="work" className="work" data-track="Side A · Karya">
      <div className="wrap">
        <Reveal>
          <p className="kicker">Side A</p>
        </Reveal>
        <Words text="Dua rilisan terbaru." className="h2" />

        <ul className="tracks" onPointerLeave={() => setActive(null)}>
          {projects.map((p, i) => (
            <li key={p.title} className={active !== null && active !== i ? "is-dim" : ""}>
              <Reveal delay={i * 90}>
                <a
                  className="track"
                  href={p.url}
                  target={p.url.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  data-cursor="Buka"
                >
                  <span className="track__no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="track__main">
                    <span className="track__title">{p.title}</span>
                    <span className="track__desc">{p.desc}</span>
                    <Sleeve p={p} className="sleeve--inline" />
                  </span>
                  <span className="track__meta">
                    <span>{p.role}</span>
                    <span>{p.tags.join(" · ")}</span>
                  </span>
                  <span className="track__year">{p.year}</span>
                </a>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      <div className={`float ${active !== null ? "is-on" : ""}`} ref={float} aria-hidden="true">
        {projects.map((p, i) => (
          <Sleeve key={p.title} p={p} className={i === active ? "is-active" : ""} />
        ))}
      </div>
    </section>
  );
}
