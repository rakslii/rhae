"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { designs, experience, profile } from "@/lib/config";
import type { Design } from "@/lib/config";
import { Reveal, Words } from "./Reveal";

const N = designs.length;
const M = N * 3; // three copies -> endless shelf
const BLOBS: ReadonlyArray<readonly [number, number, number]> = [
  [150, 330, 0], [340, 600, 120], [250, 120, 220], [90, 760, 300], [400, 250, 360], [260, 860, 420], [230, 470, 180],
];
const EASE = "cubic-bezier(.2,.8,.2,1)";
const smooth = (x: number) => x * x * (3 - 2 * x);
const stepB = (r: number) => (Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const vars = (d: Design) => ({ "--a": d.colors[0], "--b": d.colors[1], "--c": d.colors[2] }) as React.CSSProperties;

function Poster({ d, uid, blobRefs }: { d: Design; uid: string; blobRefs: React.MutableRefObject<(SVGCircleElement | null)[]> }) {
  const size = d.detailImage ? { width: 768, height: 960 } : { width: 474, height: 900 };
  const bounds = { x: -200, y: -200, width: size.width + 400, height: size.height + 400 };
  const image = d.detailImage ?? d.cover;

  return (
    <svg className="sheet__poster" viewBox={`0 0 ${size.width} ${size.height}`} style={{ aspectRatio: `${size.width} / ${size.height}` }} aria-hidden="true">
      <defs>
        <filter id={`${uid}-ink`} filterUnits="userSpaceOnUse" x={bounds.x} y={bounds.y} width={bounds.width} height={bounds.height}>
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="120" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <mask id={`${uid}-mask`} maskUnits="userSpaceOnUse" x={bounds.x} y={bounds.y} width={bounds.width} height={bounds.height}>
          <g filter={`url(#${uid}-ink)`}>
            {BLOBS.map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="0" fill="#fff" ref={(el) => { blobRefs.current[i] = el; }} />
            ))}
          </g>
        </mask>
      </defs>
      <g mask={`url(#${uid}-mask)`}>
        {image ? (
          <image
            href={image}
            x="0"
            y="0"
            width={size.width}
            height={size.height}
            preserveAspectRatio={d.detailImage ? "xMidYMid meet" : "xMidYMid slice"}
          />
        ) : (
          <>
            <rect width={size.width} height={size.height} fill={d.colors[0]} />
            <circle cx="300" cy="300" r="150" fill={d.colors[1]} />
            <rect x="40" y="620" width="394" height="14" fill={d.colors[2]} />
            <text x="40" y="720" fontSize="64" fontWeight="800" fill={d.colors[2]} style={{ fontFamily: "var(--font-display), sans-serif" }}>
              {d.title}
            </text>
          </>
        )}
      </g>
    </svg>
  );
}

export default function DesignShelf() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const blobRefs = useRef<(SVGCircleElement | null)[]>([]);
  const api = useRef({
    step: (_d: number) => {},
    open: () => {},
    close: () => {},
    runOpen: () => {},
    click: (_v: number) => {},
    hover: (_v: number) => {},
  });
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(2);
  const [mounted, setMounted] = useState(false);
  const uid = useId().replace(/:/g, "");

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const root = rootRef.current!;
    const stage = stageRef.current!;
    const ring = ringRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tapeEls = Array.from(stage.querySelectorAll<HTMLElement>(".tape"));
    const spEls = tapeEls.map((t) => t.querySelector<HTMLElement>(".sp")!);
    const cvEls = tapeEls.map((t) => t.querySelector<HTMLElement>(".cv")!);

    let H = 0, ws = 0, d = 0, gap = 0;
    const measure = () => {
      const iw = window.innerWidth, ih = window.innerHeight;
      H = iw <= 767 ? Math.min(iw * 0.6, ih * 0.4) : Math.min(ih * 0.46, iw * 0.31);
      ws = (H * 142) / 840;
      d = (H * 474) / 900;
      gap = H * 0.03;
      root.style.setProperty("--H", `${H}px`);
      root.style.setProperty("--ws", `${ws}px`);
      root.style.setProperty("--d", `${d}px`);
    };
    measure();

    let s = N + 2, T = s, active = 2, hover = -1, mx = NaN, my = NaN, tiltX = 0, tiltY = 0;
    let dragging = false, down = false, x0 = 0, T0 = 0, suppress = false, wheelTimer = 0;
    let visible = true, keyOK = false, raf = 0, last = performance.now();
    const openRef = { current: false };
    const lifts = new Array<number>(M).fill(0);
    const rs = new Array<number>(M).fill(99);
    const curSet = new Array<boolean>(M).fill(false);

    // ----- caption -----
    const vals = (f: Design) => [f.title, f.category, f.year];
    const fillCaption = (i: number, dir: number, animate: boolean) => {
      const masks = capRef.current!.querySelectorAll<HTMLElement>(".cap-mask");
      const f = designs[i];
      masks.forEach((m, li) => {
        const span = document.createElement("span");
        span.textContent = vals(f)[li];
        span.className = "cap-span";
        const olds = Array.from(m.querySelectorAll<HTMLElement>(".cap-span:not([data-leaving])"));
        m.appendChild(span);
        if (!animate || reduce) {
          olds.forEach((o) => o.remove());
          return;
        }
        span.animate([{ transform: `translateY(${dir * 105}%)` }, { transform: "translateY(0%)" }], { duration: 650, easing: EASE, fill: "both" });
        olds.forEach((o) => {
          o.dataset.leaving = "1";
          const cur = getComputedStyle(o).transform;
          const a = o.animate([{ transform: cur === "none" ? "translateY(0%)" : cur }, { transform: `translateY(${-dir * 105}%)` }], { duration: 650, easing: EASE, fill: "both" });
          a.onfinish = () => o.remove();
        });
      });
    };
    fillCaption(active, 1, false);

    // ----- render -----
    const render = (dt: number) => {
      const rect = root.getBoundingClientRect();
      const cxs = rect.left + rect.width / 2, cys = rect.top + rect.height / 2;
      const px = Number.isNaN(mx) ? cxs : mx, py = Number.isNaN(my) ? cys : my;
      const isOpen = openRef.current;
      const settled = Math.abs(T - s) < 0.3;
      const onCover = !isOpen && settled && Math.abs(px - cxs) < 0.55 * d && Math.abs(py - cys) < 0.55 * H;
      const tyT = onCover ? ((px - cxs) / (0.55 * d)) * 9 : ((px - cxs) / rect.width) * 5;
      const txT = onCover ? (-(py - cys) / (H / 2)) * 6 : 0;
      const kt = reduce ? 1 : 1 - Math.exp(-7 * dt);
      tiltY += (Math.max(-12, Math.min(12, tyT)) - tiltY) * kt;
      tiltX += (txT - tiltX) * kt;
      const kl = reduce ? 1 : 1 - Math.exp(-12 * dt);

      for (let v = 0; v < M; v++) {
        let r = mod(v - s, M);
        if (r >= M / 2) r -= M;
        rs[v] = r;
        const el = tapeEls[v];
        const x = r * (ws + gap) + (d - ws + 1.6 * gap) * stepB(r);
        if (Math.abs(x) > root.clientWidth / 2 + 1.5 * d) {
          el.style.visibility = "hidden";
          continue;
        }
        el.style.visibility = "visible";
        const o = smooth(Math.max(0, 1 - Math.abs(r)));
        const target = hover === v && Math.abs(r) > 0.5 ? 1 : 0;
        lifts[v] += (target - lifts[v]) * kl;
        const y = -o * 0.025 * H - lifts[v] * 0.045 * H;
        el.style.transform = `translate3d(${x}px,${y}px,${o * 0.2 * H}px) rotateZ(${-4.5 * o}deg) rotateX(${tiltX * o}deg) rotateY(${-90 * o + tiltY * o}deg)`;
        el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
        spEls[v].style.setProperty("--shade", String(o * 0.55));
        cvEls[v].style.setProperty("--shade", String((1 - o) * 0.5));
        const want = Math.abs(r) < 0.5 && !isOpen;
        if (want !== curSet[v]) {
          curSet[v] = want;
          if (want) el.dataset.cursor = "Buka";
          else delete el.dataset.cursor;
        }
      }
      const rk = isOpen ? 0 : smooth(Math.max(0, 1 - Math.abs(T - s) * 3));
      ring.style.transform = `scale(${rk})`;
      ring.style.pointerEvents = rk < 0.5 ? "none" : "auto";
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const k = dragging ? 18 : 5.2;
      const diff = T - s;
      s += Math.abs(diff) < 1e-4 ? diff : reduce ? diff : diff * (1 - Math.exp(-k * dt));
      if (s > M * 4) { s -= M * 3; T -= M * 3; }
      if (s < -M * 4) { s += M * 3; T += M * 3; }
      const ai = mod(Math.round(s), N);
      if (ai !== active) {
        fillCaption(ai, Math.sign(T - s) || 1, true);
        active = ai;
      }
      render(dt);
    };
    raf = requestAnimationFrame(frame);

    // ----- inputs -----
    const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    const onKey = (e: KeyboardEvent) => {
      if (openRef.current) {
        if (e.key === "Escape") api.current.close();
        return;
      }
      if (!keyOK || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement).closest("input,textarea")) return;
      if (e.key === "ArrowRight") T = Math.round(T) + 1;
      if (e.key === "ArrowLeft") T = Math.round(T) - 1;
    };
    const onWheel = (e: WheelEvent) => {
      if (openRef.current || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // vertical scroll passes through
      e.preventDefault();
      T += (e.deltaX / (ws + gap)) * 0.5;
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => { T = Math.round(T); }, 160);
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button,a")) return;
      down = true; dragging = false; x0 = e.clientX; T0 = T;
    };
    const onDrag = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!dragging && Math.abs(dx) > 5) {
        dragging = true;
        stage.setPointerCapture(e.pointerId);
      }
      if (dragging) T = T0 - dx / (ws + gap);
    };
    const onUp = () => {
      if (dragging) { T = Math.round(T); suppress = true; window.setTimeout(() => { suppress = false; }, 0); }
      down = false; dragging = false;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", measure);
    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onDrag);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    const io = new IntersectionObserver(
      ([e]) => { visible = e.intersectionRatio > 0; keyOK = e.intersectionRatio >= 0.5; },
      { threshold: [0, 0.5] }
    );
    io.observe(root);

    // ----- detail sheet -----
    const activeV = () => {
      let best = 0;
      for (let v = 0; v < M; v++) if (Math.abs(rs[v]) < Math.abs(rs[best])) best = v;
      return best;
    };
    const coverRect = () => cvEls[activeV()].getBoundingClientRect();
    const clipFrom = () => {
      const r = coverRect();
      return `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 3px)`;
    };
    const lockScroll = (on: boolean) => { document.documentElement.style.overflow = on ? "hidden" : ""; };
    let inkRaf = 0;

    api.current.open = () => {
      if (openRef.current) return;
      T = Math.round(T);
      s = T;
      render(0);
      openRef.current = true;
      setIdx(mod(Math.round(T), N));
      setOpen(true);
    };
    api.current.runOpen = () => {
      const sheet = sheetRef.current;
      if (!sheet) return;
      lockScroll(true);
      const r = coverRect();
      sheet.style.visibility = "visible";
      sheet.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
      sheet.scrollTop = 0;
      sheet.animate(
        [{ clipPath: clipFrom(), transform: "rotate(-4.5deg)" }, { clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "rotate(0deg)" }],
        { duration: reduce ? 1 : 1050, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }
      );
      sheet.querySelectorAll<HTMLElement>("[data-line] > *").forEach((el, i) => {
        el.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0%)" }], {
          duration: reduce ? 1 : 900, delay: reduce ? 0 : 620 + i * 75, easing: EASE, fill: "both",
        });
      });
      blobRefs.current.forEach((c) => c?.setAttribute("r", "0"));
      const t0 = performance.now() + (reduce ? -5000 : 0);
      cancelAnimationFrame(inkRaf);
      const tick = (now: number) => {
        const el = now - t0 - 520;
        BLOBS.forEach(([, , dl], i) => {
          const p = Math.min(1, Math.max(0, (el - dl) / 1250));
          blobRefs.current[i]?.setAttribute("r", String(720 * (1 - Math.pow(1 - p, 3))));
        });
        if (el < 2400) inkRaf = requestAnimationFrame(tick);
      };
      inkRaf = requestAnimationFrame(tick);
      sheet.querySelector<HTMLElement>(".sheet__close")?.focus({ preventScroll: true });
    };
    api.current.close = () => {
      const sheet = sheetRef.current;
      if (!sheet || !openRef.current) return;
      openRef.current = false;
      render(0);
      const a = sheet.animate(
        [{ clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "rotate(0deg)" }, { clipPath: clipFrom(), transform: "rotate(-4.5deg)" }],
        { duration: reduce ? 1 : 850, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }
      );
      a.onfinish = () => {
        sheet.style.visibility = "hidden";
        sheet.getAnimations({ subtree: true }).forEach((x) => x.cancel());
        cancelAnimationFrame(inkRaf);
        lockScroll(false);
        setOpen(false);
      };
    };
    api.current.step = (dir: number) => { if (!openRef.current) T = Math.round(T) + dir; };
    api.current.click = (v: number) => {
      if (suppress || openRef.current) return;
      const r = rs[v];
      if (Math.abs(r) < 0.5) api.current.open();
      else T = Math.round(s + r);
    };
    api.current.hover = (v: number) => { hover = v; };

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(inkRaf);
      window.clearTimeout(wheelTimer);
      io.disconnect();
      lockScroll(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", measure);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onDrag);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
    };
  }, []);

  useEffect(() => {
    if (open) api.current.runOpen();
  }, [open]);

  const cur = designs[idx];

  return (
    <section ref={rootRef} className="shelf" data-track="Side C · Desain" aria-label="Rak desain">
      <div className="wrap shelf__head">
        <Reveal>
          <p className="kicker">Side C</p>
        </Reveal>
        <Words text="Rak desain dari RHAE." className="h2" />
      </div>

      <div className="shelf__stage" ref={stageRef}>
        <div className="stage">
          {Array.from({ length: M }, (_, v) => {
            const d = designs[v % N];
            const art = d.cover;
            const sp = d.spine ?? d.cover;
            return (
              <div
                className="tape"
                key={v}
                style={vars(d)}
                onPointerEnter={() => api.current.hover(v)}
                onPointerLeave={() => api.current.hover(-1)}
                onClick={() => api.current.click(v)}
              >
                <div className="face sp" style={sp ? { backgroundImage: `url(${sp})` } : undefined}>
                  <i className="sp__dot" />
                  <span className="sp__title">{d.title}</span>
                  <span className="sp__foot">FUGO</span>
                </div>
                <div className="face cv" style={art ? { backgroundImage: `url(${art})` } : undefined}>
                  {!art && (
                    <>
                      <span className="cv__top">A {profile.name.toUpperCase()} DESIGN</span>
                      <i className="cv__shape" />
                      <span className="cv__title">{d.title}</span>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button className="shelf__ring" ref={ringRef} onClick={() => api.current.open()} aria-label="Buka desain">
        <svg viewBox="0 0 12 14" aria-hidden="true"><path d="M1 1l10 6-10 6z" /></svg>
      </button>

      <div className="shelf__cap" ref={capRef} aria-live="polite">
        <div className="cap-mask cap-mask--title" />
        <div className="cap-mask cap-mask--sub lbl" />
        <div className="cap-mask cap-mask--year" />
      </div>

      <button className="shelf__arrow shelf__arrow--l" onClick={() => api.current.step(-1)} aria-label="Desain sebelumnya" data-cursor="Prev">
        <svg viewBox="0 0 18 10" aria-hidden="true"><path d="M5 1L1 5l4 4M1 5h16" /></svg>
      </button>
      <button className="shelf__arrow shelf__arrow--r" onClick={() => api.current.step(1)} aria-label="Desain berikutnya" data-cursor="Next">
        <svg viewBox="0 0 18 10" aria-hidden="true"><path d="M13 1l4 4-4 4M17 5H1" /></svg>
      </button>

      {mounted &&
        createPortal(
          <div ref={sheetRef} className="sheet" role="dialog" aria-modal="true" aria-label={cur.title} aria-hidden={!open}>
            <button className="sheet__close lbl box" onClick={() => api.current.close()}>
              Tutup
            </button>
            <div className="sheet__logo">{profile.name}</div>
            <div className="sheet__grid">
              <div className="sheet__text">
                <div className="mask" data-line><span className="lbl sub">{cur.category}</span></div>
                <div className="mask" data-line><h3 className="sheet__title">{cur.title}</h3></div>
                <div className="mask" data-line><span className="lbl muted">{cur.year} / {cur.category} / {cur.client}</span></div>
                <div className="mask" data-line><p className="sheet__desc">{cur.desc}</p></div>
                <div className="mask" data-line><p className="sheet__credit">{cur.credit ?? `Dirancang oleh ${profile.name} di ${experience.company}.`}</p></div>
                {cur.link && (
                  <div className="mask" data-line>
                    <a className="sheet__btn lbl" href={cur.link} target="_blank" rel="noopener noreferrer">Lihat project</a>
                  </div>
                )}
              </div>
              <div className="sheet__art">
                <Poster d={cur} uid={uid} blobRefs={blobRefs} />
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}