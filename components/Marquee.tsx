"use client";

import { useEffect, useRef } from "react";

export default function Marquee({ items, dir = 1 }: { items: string[]; dir?: 1 | -1 }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let lastY = window.scrollY;
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const y = window.scrollY;
      const v = Math.min(Math.abs(y - lastY), 80);
      lastY = y;
      const half = el.scrollWidth / 2;
      if (!half) return;
      x -= dir * ((reduce ? 0 : 0.7) + v * 0.35);
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0)`;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [dir]);

  const row = items.map((t, i) => (
    <span className="marquee__item" key={i}>
      {t}
      <i className="marquee__dot" aria-hidden="true" />
    </span>
  ));
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track" ref={track}>
        {row}
        {row}
        {row}
        {row}
      </div>
    </div>
  );
}
