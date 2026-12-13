// Tiny verlet physics for a lanyard: a rope hanging from an anchor with a rigid card at the end.

export interface P {
  x: number;
  y: number;
  px: number;
  py: number;
  inv: number; // inverse mass, 0 = pinned
}
interface Stick {
  a: P;
  b: P;
  len: number;
}

export interface LanyardOptions {
  ax: number; // anchor x
  ay: number; // anchor y (where the strap is pinned, usually just above the top edge)
  ropeLen: number;
  cardW: number;
  cardH: number;
  clip: number; // gap between rope end and card top edge
  segs?: number;
  drop?: boolean; // play the "falling" entrance
}

const SUB = 1 / 240;
const ITERS = 10;
const GRAVITY = 1700;
const DAMP = 0.9986;

export class Lanyard {
  rope: P[] = [];
  card: P[] = []; // TL, TR, BR, BL
  sticks: Stick[] = [];
  dropping: boolean;
  ay: number;
  private acc = 0;
  readonly cardW: number;
  readonly cardH: number;
  readonly clip: number;

  constructor(o: LanyardOptions) {
    const segs = o.segs ?? 12;
    this.cardW = o.cardW;
    this.cardH = o.cardH;
    this.clip = o.clip;
    this.ay = o.ay;
    this.dropping = !!o.drop;

    const total = o.ropeLen + o.clip + o.cardH;
    const startY = o.drop ? o.ay - total - 60 : o.ay;
    const tilt = o.drop ? 0.3 : 0; // initial angle so it swings when it lands
    const sin = Math.sin(tilt);
    const cos = Math.cos(tilt);
    const mk = (dx: number, dy: number, inv: number): P => {
      // rotate (dx, dy) about the anchor, then place anchor at (ax, startY)
      const x = o.ax + dx * cos - dy * sin;
      const y = startY + dx * sin + dy * cos;
      return { x, y, px: x, py: y, inv };
    };

    const seg = o.ropeLen / segs;
    for (let i = 0; i <= segs; i++) this.rope.push(mk(0, i * seg, 1));
    this.rope[0].inv = o.drop ? 1 : 0;

    const top = o.ropeLen + o.clip;
    const hw = o.cardW / 2;
    const m = 0.3;
    this.card.push(mk(-hw, top, m), mk(hw, top, m), mk(hw, top + o.cardH, m), mk(-hw, top + o.cardH, m));

    for (let i = 0; i < segs; i++) this.link(this.rope[i], this.rope[i + 1]);
    const e = this.rope[segs];
    const [tl, tr, br, bl] = this.card;
    this.link(e, tl);
    this.link(e, tr);
    this.link(tl, tr);
    this.link(bl, br);
    this.link(tl, bl);
    this.link(tr, br);
    this.link(tl, br);
    this.link(tr, bl);
  }

  private link(a: P, b: P) {
    this.sticks.push({ a, b, len: Math.hypot(a.x - b.x, a.y - b.y) });
  }

  setAnchor(x: number, y: number) {
    const a = this.rope[0];
    if (a.inv === 0) {
      a.x = a.px = x;
      a.y = a.py = y;
    }
    this.ay = y;
  }

  update(dt: number) {
    this.acc += Math.min(dt, 1 / 20);
    while (this.acc >= SUB) {
      this.acc -= SUB;
      this.sub(SUB);
    }
  }

  private all(): P[] {
    return this.rope.concat(this.card);
  }

  private sub(h: number) {
    const pts = this.all();
    for (const p of pts) {
      if (p.inv === 0) continue;
      const vx = (p.x - p.px) * DAMP;
      const vy = (p.y - p.py) * DAMP;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + GRAVITY * h * h;
    }
    const anchor = this.rope[0];
    if (this.dropping && anchor.y >= this.ay) {
      this.dropping = false;
      anchor.inv = 0;
      anchor.y = this.ay;
      anchor.py = this.ay;
      anchor.px = anchor.x;
    }
    for (let k = 0; k < ITERS; k++) {
      for (const s of this.sticks) {
        const dx = s.b.x - s.a.x;
        const dy = s.b.y - s.a.y;
        const d = Math.hypot(dx, dy) || 1e-6;
        const w = s.a.inv + s.b.inv;
        if (w === 0) continue;
        const diff = (d - s.len) / d / w;
        s.a.x += dx * diff * s.a.inv;
        s.a.y += dy * diff * s.a.inv;
        s.b.x -= dx * diff * s.b.inv;
        s.b.y -= dy * diff * s.b.inv;
      }
    }
  }

  /** Card centre + rotation, for drawing. */
  pose() {
    const [tl, tr, br, bl] = this.card;
    return {
      cx: (tl.x + tr.x + br.x + bl.x) / 4,
      cy: (tl.y + tr.y + br.y + bl.y) / 4,
      angle: Math.atan2(tr.y - tl.y, tr.x - tl.x),
    };
  }

  /** Convert a point to the card's local frame (origin = centre). */
  toLocal(x: number, y: number) {
    const { cx, cy, angle } = this.pose();
    const c = Math.cos(-angle);
    const s = Math.sin(-angle);
    const dx = x - cx;
    const dy = y - cy;
    return { x: dx * c - dy * s, y: dx * s + dy * c };
  }

  nearestCorner(x: number, y: number) {
    let best = 0;
    let bd = Infinity;
    this.card.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  }

  drag(i: number, x: number, y: number) {
    const p = this.card[i];
    p.inv = 0;
    p.x = x;
    p.y = y;
    p.px = x;
    p.py = y;
    this.dropping = false;
    if (this.rope[0].inv !== 0) {
      this.rope[0].inv = 0;
    }
  }

  release(i: number, vx: number, vy: number) {
    const p = this.card[i];
    p.inv = 0.3;
    const cap = 30;
    const ux = Math.max(-cap, Math.min(cap, vx * SUB));
    const uy = Math.max(-cap, Math.min(cap, vy * SUB));
    p.px = p.x - ux;
    p.py = p.y - uy;
  }
}
