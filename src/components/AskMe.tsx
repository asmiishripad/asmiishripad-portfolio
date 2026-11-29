import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { askMe, profile } from "../data";

// A tiny "chat with me" demo. Answers stream in token by token like a language model.
// At {choice|points} the "model" hesitates briefly and samples one option,
// so every visitor can get a slightly different answer.

type Seg = { text: string } | { cands: [string, number][] };
type Tok = { t: string; choice: boolean };
type Msg = { role: "user" | "bot"; toks: Tok[]; done: boolean };
type Row = { tok: string; p: number };

function parse(answer: string): Seg[] {
  const segs: Seg[] = [];
  const re = /\{([^}]+)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(answer))) {
    if (m.index > last) segs.push({ text: answer.slice(last, m.index) });
    segs.push({
      cands: m[1].split("|").map((c) => {
        const [tok, p] = c.split(":");
        return [tok.trim(), parseFloat(p) || 0.1] as [string, number];
      }),
    });
    last = re.lastIndex;
  }
  if (last < answer.length) segs.push({ text: answer.slice(last) });
  return segs;
}

function reshape(cands: [string, number][], temp: number): Row[] {
  if (temp < 0.05) {
    const best = Math.max(...cands.map((c) => c[1]));
    return cands.map(([tok, p]) => ({ tok, p: p === best ? 1 : 0 }));
  }
  const ws = cands.map(([, p]) => Math.pow(p, 1 / temp));
  const sum = ws.reduce((a, b) => a + b, 0);
  return cands.map(([tok], i) => ({ tok, p: ws[i] / sum }));
}

function sample(rows: Row[]) {
  let r = Math.random();
  for (let i = 0; i < rows.length; i++) {
    r -= rows[i].p;
    if (r <= 0) return i;
  }
  return 0;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function AskMe() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [lastQ, setLastQ] = useState<number | null>(null);
  const runId = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, thinking]);

  const push = (tok: Tok) =>
    setMsgs((m) => {
      const copy = m.slice();
      const last = copy[copy.length - 1];
      copy[copy.length - 1] = { ...last, toks: [...last.toks, tok] };
      return copy;
    });

  const ask = useCallback(
    async (qi: number, replace = false) => {
      const id = ++runId.current;
      const { q, a } = askMe.prompts[qi];
      setLastQ(qi);
      setBusy(true);
      setMsgs((m) => {
        if (replace) return m.slice(0, -1);
        // Drop an unanswered question or an empty reply left by an interrupted run.
        const kept = m.filter((x, i) => !(i === m.length - 1 && (x.role === "user" || x.toks.length === 0)));
        const tidy = kept.filter((x, i) => !(x.role === "user" && i === kept.length - 1));
        return [...tidy.map((x) => ({ ...x, done: true })), { role: "user" as const, toks: [{ t: q, choice: false }], done: true }];
      });
      setThinking(true);
      await sleep(reduce ? 0 : 650);
      if (id !== runId.current) return;
      setThinking(false);
      setMsgs((m) => [...m, { role: "bot", toks: [], done: false }]);

      for (const seg of parse(a)) {
        if ("text" in seg) {
          for (const t of seg.text.match(/\s*\S+|\s+$/g) ?? []) {
            if (id !== runId.current) return;
            push({ t, choice: false });
            await sleep(reduce ? 0 : 38);
          }
        } else {
          const r = reshape(seg.cands, 0.8);
          await sleep(reduce ? 0 : 220);
          if (id !== runId.current) return;
          push({ t: r[sample(r)].tok, choice: true });
        }
      }
      setMsgs((m) => m.map((x) => ({ ...x, done: true })));
      setBusy(false);
    },
    [reduce]
  );

  useEffect(() => {
    const t = setTimeout(() => ask(0), reduce ? 0 : 900);
    return () => {
      clearTimeout(t);
      runId.current++;
    };
  }, [ask, reduce]);

  return (
    <div className="chat">
        <div className="chat-head">
          <span className="chat-dot" />
          <span>ask-{profile.initials.toLowerCase()} · a very small language model</span>
        </div>
        <div className="chat-log" ref={logRef} aria-live="polite">
          {msgs.map((m, i) => (
            <motion.div
              key={i}
              className={`msg msg-${m.role}`}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.25 }}
            >
              {m.role === "bot" && <span className="avatar">{profile.initials}</span>}
              <p>
                {m.toks.map((t, j) => (
                  <span key={j}>{t.t}</span>
                ))}
                {m.role === "bot" && !m.done && <span className="caret" />}
              </p>
            </motion.div>
          ))}
          {thinking && (
            <div className="msg msg-bot">
              <span className="avatar">{profile.initials}</span>
              <p className="dots" aria-label="thinking">
                <i />
                <i />
                <i />
              </p>
            </div>
          )}
        </div>
        <div className="chips-row">
          {askMe.prompts.map((p, i) => (
            <motion.button
              key={p.q}
              className="prompt-chip"
              onClick={() => ask(i)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              disabled={busy && lastQ === i}
            >
              {p.q}
            </motion.button>
          ))}
        </div>
    </div>
  );
}
