import { useEffect, useRef } from "react";
import { backgroundTopics, projects } from "../data";

// Background: a slowly drifting "embedding space" — four labelled clusters
// of points (one per topic you're exploring), with faint constellation lines
// between close neighbours. Your cursor is the query: it attends to the
// nearest points with curved arcs, and small pulses travel along each arc.
// Click anywhere empty to drop new points that drift into their nearest
// cluster. With no pointer (phones, or idle) the query wanders on its own.
// Each project's keywords float beside points in that project's cluster
// (project 1 → cluster 1, project 2 → cluster 2, …) and brighten when attended.

const TOP_K = 6;
const K = Math.min(5, Math.max(4, projects.length)); // number of clusters
const RANGE = 280;
const LINK = 64; // max distance for constellation lines
const MAX_EXTRA = 80;

type P = { x: number; y: number; ox: number; oy: number; vx: number; vy: number; c: number; r: number; glow: number; born: number };

export default function EmbeddingField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, t = 0;
    let pts: P[] = [];
    let base = 0;
    let tags: { idx: number; text: string }[] = [];
    let centers: { x: number; y: number; a: number }[] = [];
    let palette: string[] = [];
    let ink = "#000";
    const q = { x: -1, y: -1, tx: -1, ty: -1, last: -1e9 };
    const ripples: { x: number; y: number; c: number; t: number }[] = [];

    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      palette = ["--c1", "--c2", "--c3", "--c4", "--c5"].map((v) => s.getPropertyValue(v).trim());
      ink = s.getPropertyValue("--muted").trim();
    };

    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed = 11;
      // One cluster per project (at least 4), laid out on a jittered 2-row grid.
      const cols = Math.ceil(K / 2);
      centers = Array.from({ length: K }, (_, i) => {
        const row = i < cols ? 0 : 1;
        const col = row === 0 ? i : i - cols;
        const inRow = row === 0 ? cols : K - cols;
        return {
          x: w * ((col + 0.5) / inRow + (rnd() - 0.5) * (0.5 / inRow)),
          y: h * ((row === 0 ? 0.24 : 0.7) + (rnd() - 0.5) * 0.18),
          a: i * 1.7,
        };
      });
      const n = Math.round(Math.min(170, Math.max(70, (w * h) / 8000)));
      pts = Array.from({ length: n }, (_, i) => {
        const c = i % K;
        const ang = rnd() * Math.PI * 2;
        const rad = Math.sqrt(rnd()) * Math.min(w, h) * (K > 4 ? 0.2 : 0.24);
        const ox = Math.cos(ang) * rad;
        const oy = Math.sin(ang) * rad;
        return {
          x: centers[c].x + ox,
          y: centers[c].y + oy,
          ox,
          oy,
          vx: (rnd() - 0.5) * 0.2,
          vy: (rnd() - 0.5) * 0.2,
          c,
          r: 1.5 + rnd() * 2,
          glow: 0,
          born: -1e9,
        };
      });
      base = n;
      // Pin each project keyword to a point on the outer edge of its cluster,
      // spaced evenly around it so the words don't pile onto the cluster label.
      tags = projects.slice(0, K).flatMap((proj, c) => {
        const outer = pts
          .map((p, idx) => ({ idx, r: Math.hypot(p.ox, p.oy), a: Math.atan2(p.oy, p.ox) }))
          .filter((o) => pts[o.idx].c === c);
        const maxR = Math.max(...outer.map((o) => o.r));
        const onScreen = (o: { idx: number }) => {
          const p = pts[o.idx];
          return p.x > 30 && p.x < w - 140 && p.y > 50 && p.y < h - 30;
        };
        const ring = outer.filter((o) => o.r > maxR * 0.45 && onScreen(o));
        const used = new Set<number>();
        return proj.keywords.map((text, k) => {
          const target = -Math.PI / 2 + (k / Math.max(1, proj.keywords.length)) * Math.PI * 2;
          const best = ring
            .filter((o) => !used.has(o.idx))
            .sort((x, y) => Math.abs(Math.atan2(Math.sin(x.a - target), Math.cos(x.a - target))) - Math.abs(Math.atan2(Math.sin(y.a - target), Math.cos(y.a - target))))[0];
          if (best) used.add(best.idx);
          return { idx: best ? best.idx : c, text };
        });
      });
      readColors();
    };

    const centreOf = (c: number) => {
      const cc = centers[c];
      return { x: cc.x + Math.cos(t * 0.0012 + cc.a) * 40, y: cc.y + Math.sin(t * 0.0015 + cc.a) * 30 };
    };

    const quad = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, u: number) => {
      const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
      return [a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1];
    };

    const frame = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);

      if (performance.now() - q.last > 2500) {
        q.tx = w * (0.5 + 0.4 * Math.sin(t * 0.0021));
        q.ty = h * (0.5 + 0.36 * Math.sin(t * 0.0033 + 1));
      }
      if (q.x < 0) { q.x = q.tx; q.y = q.ty; }
      q.x += (q.tx - q.x) * 0.12;
      q.y += (q.ty - q.y) * 0.12;

      const cs = centers.map((_, i) => centreOf(i));
      for (const p of pts) {
        // Each point is tethered to its own home spot in the cluster, which
        // slowly rotates around the (also drifting) cluster centre.
        const rot = t * 0.0004 * (p.c % 2 ? 1 : -1);
        const cx = cs[p.c].x + p.ox * Math.cos(rot) - p.oy * Math.sin(rot);
        const cy = cs[p.c].y + p.ox * Math.sin(rot) + p.oy * Math.cos(rot);
        const young = t - p.born < 240;
        const pull = young ? 0.0006 : 0.0002;
        p.vx += (cx - p.x) * pull + (Math.random() - 0.5) * 0.03;
        p.vy += (cy - p.y) * pull + (Math.random() - 0.5) * 0.03;
        p.vx *= young ? 0.97 : 0.985;
        p.vy *= young ? 0.97 : 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.glow *= 0.93;
      }

      // Constellation lines between close neighbours in the same cluster.
      ctx.lineWidth = 0.8;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          if (a.c !== b.c) continue;
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > LINK * LINK) continue;
          ctx.globalAlpha = (1 - Math.sqrt(d2) / LINK) * 0.22 + Math.max(a.glow, b.glow) * 0.3;
          ctx.strokeStyle = palette[a.c];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Cluster labels.
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      cs.forEach((c, i) => {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = palette[i];
        // A cluster is named after its project once that project has keywords.
        const proj = projects[i];
        ctx.fillText(proj && proj.keywords.length ? proj.short ?? proj.title : backgroundTopics[i] ?? "", c.x, c.y);
      });

      // Attention arcs from the query to its nearest points, with pulses.
      const near = pts
        .map((p) => ({ p, d: Math.hypot(p.x - q.x, p.y - q.y) }))
        .filter((o) => o.d < RANGE)
        .sort((a, b) => a.d - b.d)
        .slice(0, TOP_K);
      const exps = near.map((o) => Math.exp(-o.d / 60));
      const sum = exps.reduce((a, b) => a + b, 0) || 1;
      near.forEach((o, i) => {
        const wgt = exps[i] / sum;
        o.p.glow = Math.max(o.p.glow, Math.min(1, wgt * 2.2));
        const mx = (q.x + o.p.x) / 2 + (o.p.y - q.y) * 0.25;
        const my = (q.y + o.p.y) / 2 - (o.p.x - q.x) * 0.25;
        ctx.strokeStyle = palette[o.p.c];
        ctx.globalAlpha = 0.15 + wgt * 0.75;
        ctx.lineWidth = 0.6 + wgt * 3;
        ctx.beginPath();
        ctx.moveTo(q.x, q.y);
        ctx.quadraticCurveTo(mx, my, o.p.x, o.p.y);
        ctx.stroke();
        // Pulse travelling from the point back to the query.
        const u = 1 - ((t * 0.018 + i * 0.37) % 1);
        const [px, py] = quad(q.x, q.y, mx, my, o.p.x, o.p.y, u);
        ctx.globalAlpha = 0.5 + wgt * 0.5;
        ctx.fillStyle = palette[o.p.c];
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + wgt * 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Points.
      for (const p of pts) {
        ctx.fillStyle = palette[p.c];
        if (p.glow > 0.05) {
          ctx.globalAlpha = p.glow * 0.22;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + 10 * p.glow, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.42 + p.glow * 0.55;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + p.glow * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Project keywords.
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      for (const tag of tags) {
        const p = pts[tag.idx];
        if (!p) continue;
        ctx.globalAlpha = 0.5 + p.glow * 0.5;
        ctx.fillStyle = palette[p.c];
        ctx.fillText(tag.text, p.x + 7, p.y + 4);
      }

      // Click ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.t += 1;
        const k = r.t / 50;
        if (k >= 1) { ripples.splice(i, 1); continue; }
        ctx.globalAlpha = (1 - k) * 0.6;
        ctx.strokeStyle = palette[r.c];
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 6 + k * 60, 0, Math.PI * 2);
        ctx.stroke();
      }

      // The query point.
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(q.x, q.y, 6 + Math.sin(t * 0.08) * 1.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (!reduce) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      q.tx = e.clientX;
      q.ty = e.clientY;
      q.last = performance.now();
    };

    // Click on empty space → a burst of new points joins the nearest cluster.
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("a, button, input, label, .chat, .card, .modal, .nav, .skill-group, .facts")) return;
      const cs = centers.map((_, i) => centreOf(i));
      let c = 0;
      cs.forEach((p, i) => {
        if (Math.hypot(p.x - e.clientX, p.y - e.clientY) < Math.hypot(cs[c].x - e.clientX, cs[c].y - e.clientY)) c = i;
      });
      for (let k = 0; k < 7; k++) {
        const ang = (k / 7) * Math.PI * 2;
        const ra = Math.random() * Math.PI * 2;
        const rr = Math.sqrt(Math.random()) * Math.min(w, h) * 0.24;
        pts.push({ x: e.clientX, y: e.clientY, ox: Math.cos(ra) * rr, oy: Math.sin(ra) * rr, vx: Math.cos(ang) * 3, vy: Math.sin(ang) * 3, c, r: 1.6 + Math.random() * 1.8, glow: 1, born: t });
      }
      if (pts.length > base + MAX_EXTRA) pts.splice(base, pts.length - base - MAX_EXTRA);
      ripples.push({ x: e.clientX, y: e.clientY, c, t: 0 });
      if (reduce) frame();
    };

    resize();
    frame();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", readColors);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      mo.disconnect();
      mq.removeEventListener("change", readColors);
    };
  }, []);

  return <canvas ref={ref} className="field" aria-hidden="true" />;
}
