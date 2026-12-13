"use client";

import { useEffect, useRef, useState } from "react";

export function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function Words({ text, className = "" }: { text: string; className?: string }) {
  const { ref, inView } = useInView<HTMLHeadingElement>(0.3);
  return (
    <h2 ref={ref} className={`words ${inView ? "is-in" : ""} ${className}`} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span className="words__mask" key={i} aria-hidden="true">
          <span className="words__word" style={{ transitionDelay: `${i * 70}ms` }}>
            {w}&nbsp;
          </span>
        </span>
      ))}
    </h2>
  );
}
