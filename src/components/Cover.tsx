// Generative cover art for project cards — four computer-science motifs
// (a tree, a training curve, a code editor, a small network), picked by
// index and seeded by the project title so each card is unique.

function rng(seedStr: string) {
  let s = 0;
  for (const ch of seedStr) s = (s * 31 + ch.charCodeAt(0)) % 2147483647;
  s = s || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const C = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)"];
const VB = "0 0 300 170";

// Braille dot numbers per letter (1-2-3 down the left column, 4-5-6 down the right).
const BRAILLE: Record<string, number[]> = {
  a: [1], b: [1, 2], c: [1, 4], d: [1, 4, 5], e: [1, 5], f: [1, 2, 4], g: [1, 2, 4, 5], h: [1, 2, 5],
  i: [2, 4], j: [2, 4, 5], k: [1, 3], l: [1, 2, 3], m: [1, 3, 4], n: [1, 3, 4, 5], o: [1, 3, 5],
  p: [1, 2, 3, 4], q: [1, 2, 3, 4, 5], r: [1, 2, 3, 5], s: [2, 3, 4], t: [2, 3, 4, 5], u: [1, 3, 6],
  v: [1, 2, 3, 6], w: [2, 4, 5, 6], x: [1, 3, 4, 6], y: [1, 3, 4, 5, 6], z: [1, 3, 5, 6],
};

function BrailleCover({ word, color }: { word: string; color: string }) {
  const letters = word.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10).split("");
  const cellW = 30;
  const startX = 150 - (letters.length * cellW) / 2 + 7;
  const dots = letters.flatMap((ch, i) =>
    [1, 2, 3, 4, 5, 6].map((d) => {
      const on = (BRAILLE[ch] ?? []).includes(d);
      const x = startX + i * cellW + (d > 3 ? 12 : 0);
      const y = 62 + ((d - 1) % 3) * 14;
      return (
        <circle key={`${i}-${d}`} className={on ? "cv-node" : undefined} cx={x} cy={y} r={on ? 5 : 2.2}
          fill={on ? color : "var(--muted)"} opacity={on ? 1 : 0.25} style={{ animationDelay: `${i * 80}ms` }} />
      );
    })
  );
  return (
    <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {dots}
      <text x="150" y="140" textAnchor="middle" fill="var(--muted)" style={{ font: '500 11px "JetBrains Mono", monospace', letterSpacing: "0.3em" }}>
        {word.toUpperCase()}
      </text>
    </svg>
  );
}

// A memory-game board: face-down cards, with a few flipped to show fruit
// and the order they must be clicked in.
function MemoryCover({ color }: { color: string }) {
  const fruits: Record<number, { fill: string; order: number }> = {
    1: { fill: "var(--c1)", order: 2 },
    4: { fill: "var(--c4)", order: 1 },
    6: { fill: "var(--c3)", order: 3 },
  };
  const cards = [];
  for (let i = 0; i < 8; i++) {
    const x = 42 + (i % 4) * 56;
    const y = 22 + Math.floor(i / 4) * 66;
    const f = fruits[i];
    cards.push(
      <g key={i} className={f ? "cv-node" : undefined} style={{ animationDelay: `${(f?.order ?? 0) * 150}ms` }}>
        <rect x={x} y={y} width="46" height="58" rx="7"
          fill={f ? "var(--surface)" : color} fillOpacity={f ? 1 : 0.85} stroke={f ? color : "none"} strokeWidth="2" />
        {!f && <path d={`M${x + 14} ${y + 29} h18 M${x + 23} ${y + 20} v18`} stroke="var(--surface)" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />}
        {f && (
          <>
            <circle cx={x + 23} cy={y + 32} r="11" fill={f.fill} />
            <path d={`M${x + 23} ${y + 21} q2 -6 6 -7`} stroke="var(--ink)" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <ellipse cx={x + 29} cy={y + 15} rx="4.5" ry="2.4" fill="var(--c3)" transform={`rotate(-25 ${x + 29} ${y + 15})`} />
            <circle cx={x + 8} cy={y + 8} r="7" fill={color} />
            <text x={x + 8} y={y + 11.5} textAnchor="middle" fill="#fff" style={{ font: '600 10px "JetBrains Mono", monospace' }}>{f.order}</text>
          </>
        )}
      </g>
    );
  }
  return <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{cards}</svg>;
}

// Text classification: two article snippets on the left, the model's verdict
// on the right as probability bars.
function NewsCover({ color }: { color: string }) {
  const article = (y: number, widths: number[], k: number) => (
    <g key={y} className="cv-node" style={{ animationDelay: `${k * 200}ms` }}>
      <rect x="22" y={y} width="140" height="62" rx="8" fill="var(--surface)" stroke="var(--line)" />
      <rect x="32" y={y + 10} width="92" height="8" rx="4" fill="var(--ink)" opacity="0.75" />
      {widths.map((w, i) => (
        <rect key={i} x="32" y={y + 26 + i * 10} width={w} height="5" rx="2.5" fill="var(--muted)" opacity="0.35" />
      ))}
    </g>
  );
  const bar = (y: number, label: string, p: number, fill: string) => (
    <g key={label}>
      <text x="186" y={y} fill="var(--muted)" style={{ font: '500 10px "JetBrains Mono", monospace' }}>{label}</text>
      <rect x="186" y={y + 6} width="92" height="9" rx="4.5" fill="var(--line)" />
      <rect className="cv-line" x="186" y={y + 6} width={92 * p} height="9" rx="4.5" fill={fill} />
      <text x="278" y={y} textAnchor="end" fill="var(--ink)" style={{ font: '500 10px "JetBrains Mono", monospace' }}>{Math.round(p * 100)}%</text>
    </g>
  );
  return (
    <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {article(16, [118, 104, 112], 0)}
      {article(90, [110, 120, 86], 1)}
      <path d="M166 85 h12" stroke={color} strokeWidth="2" strokeLinecap="round" />
      {bar(58, "fake", 0.91, "var(--c1)")}
      {bar(98, "real", 0.09, "var(--c3)")}
    </svg>
  );
}

// Line-following arena: a black track with decision nodes, and the bot
// driving along it (motion is skipped for people who prefer reduced motion).
function RobotCover({ color }: { color: string }) {
  const track = "M30 130 H110 V50 H190 V120 H270";
  const nodes: [number, number][] = [[110, 130], [110, 50], [190, 50], [190, 120]];
  return (
    <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="14" y="20" width="272" height="134" rx="10" fill="none" stroke="var(--line)" strokeDasharray="4 5" />
      <path d={track} fill="none" stroke="var(--ink)" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" />
      {nodes.map(([x, y], i) => (
        <rect key={i} className="cv-node" x={x - 8} y={y - 8} width="16" height="16" rx="3" fill={color} style={{ animationDelay: `${i * 150}ms` }} />
      ))}
      <circle cx="270" cy="120" r="9" fill="none" stroke={color} strokeWidth="2.5" />
      <g className="cv-bot">
        <rect x="-11" y="-9" width="22" height="18" rx="5" fill="var(--surface)" stroke={color} strokeWidth="2.5" />
        <rect x="-8" y="-13" width="6" height="4" rx="1.5" fill="var(--ink)" />
        <rect x="2" y="-13" width="6" height="4" rx="1.5" fill="var(--ink)" />
        <rect x="-8" y="9" width="6" height="4" rx="1.5" fill="var(--ink)" />
        <rect x="2" y="9" width="6" height="4" rx="1.5" fill="var(--ink)" />
        <circle cx="6" cy="0" r="2.5" fill={color} />
        {!window.matchMedia("(prefers-reduced-motion: reduce)").matches ? (
          <animateMotion dur="6s" repeatCount="indefinite" rotate="auto" path={track} />
        ) : (
          <animateMotion dur="0.01s" fill="freeze" keyPoints="0.45;0.45" keyTimes="0;1" calcMode="linear" rotate="auto" path={track} />
        )}
      </g>
    </svg>
  );
}

// Chatbot: a visitor's question and the bot's answer, with the bot typing.
function ChatCover({ color }: { color: string }) {
  return (
    <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="cv-node" style={{ animationDelay: "0ms" }}>
        <rect x="150" y="18" width="126" height="34" rx="14" fill="var(--ink)" />
        <rect x="164" y="31" width="70" height="7" rx="3.5" fill="var(--bg)" opacity="0.8" />
        <rect x="240" y="31" width="22" height="7" rx="3.5" fill="var(--bg)" opacity="0.5" />
      </g>
      <circle cx="40" cy="80" r="13" fill={color} />
      <circle cx="35.5" cy="77" r="2.2" fill="#fff" />
      <circle cx="44.5" cy="77" r="2.2" fill="#fff" />
      <path d="M35 84 q5 4 10 0" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
      <g className="cv-node" style={{ animationDelay: "200ms" }}>
        <rect x="62" y="62" width="168" height="48" rx="14" fill="var(--surface)" stroke={color} strokeWidth="2" />
        <rect x="76" y="75" width="118" height="7" rx="3.5" fill={color} opacity="0.85" />
        <rect x="76" y="90" width="84" height="7" rx="3.5" fill="var(--muted)" opacity="0.4" />
      </g>
      <g className="cv-node" style={{ animationDelay: "400ms" }}>
        <rect x="62" y="120" width="62" height="30" rx="14" fill="var(--surface)" stroke="var(--line)" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={80 + i * 13} cy="135" r="3.5" fill="var(--muted)" opacity={0.35 + i * 0.2} />
        ))}
      </g>
    </svg>
  );
}

export default function Cover({ seed, kind, special }: { seed: string; kind: number; special?: "braille" | "memory" | "news" | "robot" | "chat" }) {
  const r = rng(seed);
  const main = C[kind % C.length];
  if (special === "braille") return <BrailleCover word={seed} color={main} />;
  if (special === "memory") return <MemoryCover color={main} />;
  if (special === "news") return <NewsCover color={main} />;
  if (special === "robot") return <RobotCover color={main} />;
  if (special === "chat") return <ChatCover color={main} />;

  if (kind % 4 === 0) {
    // A tree (data structures / algorithms): a few levels, some branches pruned.
    const nodes: { x: number; y: number; d: number }[] = [];
    const edges: [number, number, number, number][] = [];
    const grow = (x: number, y: number, d: number, spread: number) => {
      nodes.push({ x, y, d });
      if (d === 3) return;
      for (const dir of [-1, 1]) {
        if (d > 0 && r() < 0.25) continue;
        const nx = x + dir * spread;
        const ny = y + 40;
        edges.push([x, y, nx, ny]);
        grow(nx, ny, d + 1, spread / 2);
      }
    };
    grow(150, 24, 0, 68);
    return (
      <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {edges.map(([a, b, c, d], i) => (
          <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="var(--muted)" strokeOpacity="0.5" strokeWidth="2" />
        ))}
        {nodes.map((n, i) => (
          <circle key={i} className="cv-node" cx={n.x} cy={n.y} r={11 - n.d * 1.5}
            fill={n.d === 0 ? main : "var(--surface)"} stroke={main} strokeWidth="2.5" style={{ animationDelay: `${i * 60}ms` }} />
        ))}
      </svg>
    );
  }

  if (kind % 4 === 1) {
    // Training curve: a smooth trend over a noisy raw trace.
    const pts = Array.from({ length: 40 }, (_, i) => {
      const x = 16 + i * 7;
      const base = 140 - 110 * (1 - Math.exp(-i / 9));
      return [x, base, base + (r() - 0.5) * 22] as const;
    });
    const smooth = pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
    const noisy = pts.map(([x, , y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
    return (
      <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {[40, 80, 120].map((y) => <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="var(--line)" />)}
        <path d={noisy} fill="none" stroke={main} strokeOpacity="0.3" strokeWidth="1.5" />
        <path className="cv-draw" d={smooth} fill="none" stroke={main} strokeWidth="3.5" strokeLinecap="round" pathLength={1} />
      </svg>
    );
  }

  if (kind % 4 === 2) {
    // Code editor: window chrome plus syntax-coloured lines with indentation.
    const lines = [];
    let indent = 0;
    for (let i = 0; i < 7; i++) {
      const y = 50 + i * 15;
      let x = 62 + indent * 16;
      const parts = 1 + Math.floor(r() * 3);
      for (let k = 0; k < parts; k++) {
        const w = 14 + r() * 36;
        lines.push(
          <rect key={`${i}-${k}`} className="cv-line" x={x} y={y} width={w} height="7" rx="3.5"
            fill={k === 0 ? main : C[Math.floor(r() * 4)]} opacity={k === 0 ? 0.9 : 0.45}
            style={{ animationDelay: `${i * 90 + k * 30}ms` }} />
        );
        x += w + 6;
      }
      indent = Math.max(0, Math.min(3, indent + (r() < 0.45 ? 1 : r() < 0.6 ? -1 : 0)));
    }
    return (
      <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect x="40" y="16" width="220" height="150" rx="10" fill="var(--surface)" stroke="var(--line)" />
        {[0, 1, 2].map((i) => <circle key={i} cx={56 + i * 12} cy="30" r="3.5" fill={C[i]} />)}
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} x="48" y={50 + i * 15} width="6" height="7" rx="2" fill="var(--muted)" opacity="0.3" />
        ))}
        {lines}
      </svg>
    );
  }

  // Small neural network: layers of nodes with weighted edges.
  const layers = [3, 5, 5, 2];
  const nodes = layers.map((cnt, li) =>
    Array.from({ length: cnt }, (_, k) => [50 + li * 66, 85 + (k - (cnt - 1) / 2) * 28] as const)
  );
  const edges = [];
  for (let li = 0; li < layers.length - 1; li++)
    for (const a of nodes[li]) for (const b of nodes[li + 1]) {
      const w = r();
      edges.push(<line key={`${a}-${b}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={w > 0.6 ? main : "var(--muted)"} strokeOpacity={0.15 + w * 0.6} strokeWidth={0.5 + w * 2} />);
    }
  return (
    <svg viewBox={VB} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {edges}
      {nodes.flat().map(([x, y], i) => (
        <circle key={i} className="cv-node" cx={x} cy={y} r="7" fill="var(--surface)" stroke={main} strokeWidth="2.5" style={{ animationDelay: `${i * 70}ms` }} />
      ))}
    </svg>
  );
}
