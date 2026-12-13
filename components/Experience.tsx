"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { experience } from "@/lib/config";

const COLORS = ["#f4a259", "#8fb0dc", "#f5ecdf", "#e8604c"];
const { clips, lanes, months } = experience;
const TOTAL = months.length;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function wave(seed: number, n = 44) {
  let x = seed * 9301 + 49297;
  return Array.from({ length: n }, () => {
    x = (x * 9301 + 49297) % 233280;
    return 0.25 + 0.75 * (x / 233280);
  });
}

function Bars({ seed }: { seed: number }) {
  const bars = useMemo(() => wave(seed), [seed]);
  return (
    <>
      {bars.map((h, i) => (
        <i key={i} style={{ height: `${h * 70}%` }} />
      ))}
    </>
  );
}

export default function Experience() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dawRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const clipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = scrollRef.current!;
    const daw = dawRef.current!;
    let cur = -1;
    let raf = 0;
    let queued = false;

    const update = () => {
      queued = false;
      const r = el.getBoundingClientRect();
      const range = r.height - window.innerHeight;
      const p = range > 0 ? clamp(-r.top / range) : 0;
      const pos = p * TOTAL;
      daw.style.setProperty("--ep", String(p));
      clips.forEach((c, i) => {
        clipRefs.current[i]?.style.setProperty("--fill", String(clamp((pos - c.start) / (c.end - c.start))));
      });
      let a = 0;
      clips.forEach((c, i) => {
        if (pos >= c.start) a = i;
      });
      if (a !== cur) {
        cur = a;
        setActive(a);
      }
      if (timeRef.current) timeRef.current.textContent = `${months[Math.min(TOTAL - 1, Math.floor(pos))]} 2025`;
    };
    const on = () => {
      if (queued) return;
      queued = true;
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  const now = clips[active];

  return (
    <section id="experience" className="exp" data-track="Side B · Pengalaman">
      <div className="exp__scroll" ref={scrollRef}>
        <div className="exp__sticky">
          <div className="wrap">
            <p className="kicker">
              Side B · {experience.from} – {experience.to}
            </p>
            <h2 className="exp__title">{experience.company}</h2>
            <p className="exp__role">{experience.role}</p>
          </div>

          <div className="wrap">
            <div className="daw" ref={dawRef} style={{ ["--n" as string]: TOTAL }}>
              <div className="daw__ruler">
                <span className="daw__time" ref={timeRef}>
                  {months[0]} 2025
                </span>
                <div className="daw__months">
                  {months.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
              </div>

              {lanes.map((name, li) => (
                <div className="lane" key={name} style={{ ["--lc" as string]: COLORS[li] }} data-live={now.lane === li}>
                  <div className="lane__head">
                    <span>{name}</span>
                    <i className="meter" aria-hidden="true">
                      <b /><b /><b /><b /><b />
                    </i>
                  </div>
                  <div className="lane__track">
                    {clips.map((c, ci) =>
                      c.lane === li ? (
                        <div
                          key={c.title}
                          className="clip"
                          data-on={ci === active}
                          ref={(n) => {
                            clipRefs.current[ci] = n;
                          }}
                          style={{
                            left: `${(c.start / TOTAL) * 100}%`,
                            width: `${((c.end - c.start) / TOTAL) * 100}%`,
                          }}
                        >
                          <div className="clip__wave" aria-hidden="true"><Bars seed={ci + 3} /></div>
                          <div className="clip__wave is-lit" aria-hidden="true"><Bars seed={ci + 3} /></div>
                          <span className="clip__name">{c.title}</span>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              ))}
              <div className="daw__playhead" aria-hidden="true" />
            </div>
          </div>

          <div className="wrap now" aria-live="polite">
            <div className="now__body" key={active}>
              <div>
                <p className="now__tag">{lanes[now.lane]}</p>
                <h3 className="now__title">{now.title}</h3>
              </div>
              <div>
                <p className="now__text">{now.desc}</p>
                {now.note && <p className="now__note">{now.note}</p>}
              </div>
            </div>
          </div>

          <p className="exp__hint">Scroll buat geser playhead</p>
        </div>
      </div>
    </section>
  );
}