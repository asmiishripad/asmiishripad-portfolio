import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { MouseEvent } from "react";
import Cover from "./Cover";
import { projects, type Project } from "../data";


export default function Projects() {
  const [open, setOpen] = useState<Project | null>(null);
  const [viewer, setViewer] = useState<{ src: string; label: string; pages?: string[] } | null>(null);
  const isImage = (href: string) => /\.(webp|png|jpe?g|gif|avif)$/i.test(href);
  const list = projects;

  useEffect(() => {
    if (!open) return;
    // Escape closes the image viewer first, then the project.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setViewer((v) => {
        if (!v) setOpen(null);
        return null;
      });
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <LayoutGroup>

      <motion.ul className="cards" layout>
        <AnimatePresence initial={false} mode="popLayout">
          {list.map((p) => (
            <motion.li
              key={p.title}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card p={p} n={projects.indexOf(p)} onOpen={() => setOpen(p)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {createPortal(
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setViewer(null);
                setOpen(null);
              }}
            />
            <div className="modal-wrap">
              <motion.div
                className="modal"
                layoutId={`card-${open.title}`}
                role="dialog"
                aria-modal="true"
                aria-label={open.title}
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
              >
                <button className="modal-close" onClick={() => setOpen(null)} aria-label="Close" autoFocus>
                  ×
                </button>
                <p className="eyebrow">
                  {open.year}
                </p>
                <motion.h3 layoutId={`title-${open.title}`}>{open.title}</motion.h3>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 0.15 } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                >
                  <div className="modal-media">
                    {open.image ? <img src={open.image} alt="" /> : <Cover seed={open.title} kind={projects.indexOf(open)} special={open.cover} />}
                  </div>
                  <p>{open.description}</p>
                  {open.outcomes && open.outcomes.length > 0 && (
                    <>
                      <h4>Outcomes</h4>
                      <ul>
                        {open.outcomes.map((o) => (
                          <li key={o}>{o}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <div className="chips">
                    {open.stack.map((s) => (
                      <span className="chip" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                  {open.links.length > 0 && (
                  <div className="modal-links">
                    {open.links.map((l) => (
                      isImage(l.href) || l.pages ? (
                        <button key={l.label} className="btn" onClick={() => setViewer({ src: l.href, label: l.label, pages: l.pages })}>
                          {l.pages ? `Read ${l.label.toLowerCase()}` : `View ${l.label.toLowerCase()}`}
                        </button>
                      ) : (
                        <a key={l.label} className="btn" href={l.href} target="_blank" rel="noreferrer">
                          {l.label} ↗
                        </a>
                      )
                    ))}
                  </div>
                  )}
                </motion.div>
              </motion.div>
            </div>
            <AnimatePresence>
              {viewer && (
                <motion.div
                  className={viewer.pages ? "viewer viewer-doc" : "viewer"}
                  role="dialog"
                  aria-modal="true"
                  aria-label={viewer.label}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setViewer(null)}
                >
                  {viewer.pages && (
                    <div className="viewer-bar viewer-bar-top" onClick={(e) => e.stopPropagation()}>
                      <a className="btn" href={viewer.src} download>
                        Download PDF
                      </a>
                      <button className="btn btn-solid" onClick={() => setViewer(null)} autoFocus>
                        Close
                      </button>
                    </div>
                  )}
                  {(viewer.pages ?? [viewer.src]).map((src, i) => (
                    <motion.img
                      key={src}
                      src={src}
                      loading={i < 2 ? "eager" : "lazy"}
                      alt={`${open.title} — ${viewer.label}${viewer.pages ? `, page ${i + 1}` : ""}`}
                      initial={{ scale: 0.95, y: 12, opacity: 0 }}
                      animate={{ scale: 1, y: 0, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 26 }}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ))}
                  {!viewer.pages && (
                    <div className="viewer-bar" onClick={(e) => e.stopPropagation()}>
                      <a className="btn" href={viewer.src} target="_blank" rel="noreferrer">
                        Open full size ↗
                      </a>
                      <button className="btn btn-solid" onClick={() => setViewer(null)} autoFocus>
                        Close
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </AnimatePresence>,
      document.body
      )}
    </LayoutGroup>
  );
}

function Card({ p, n, onOpen }: { p: Project; n: number; onOpen: () => void }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 200, damping: 18 });
  const glare = useTransform([mx, my], ([x, y]: number[]) =>
    `radial-gradient(circle at ${x * 100}% ${y * 100}%, color-mix(in srgb, var(--c2) 18%, transparent), transparent 55%)`
  );

  const move = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const leave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.div className="card-tilt" style={{ rotateX: rx, rotateY: ry }} onMouseMove={move} onMouseLeave={leave}>
      <motion.button className="card" layoutId={`card-${p.title}`} onClick={onOpen}>
        <motion.span className="card-glare" style={{ background: glare }} aria-hidden="true" />
        <span className="card-cover">
          {p.image ? <img src={p.image} alt="" /> : <Cover seed={p.title} kind={n} special={p.cover} />}
          <span className="card-num">{String(n + 1).padStart(2, "0")}</span>
        </span>
        <span className="card-body">
          <span className="card-meta">
            <span>{p.year}</span>
          </span>
          <motion.span className="project-title" layoutId={`title-${p.title}`}>
            {p.title}
          </motion.span>
          <span className="project-blurb">{p.blurb}</span>
          <span className="card-stack">
            {p.stack.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </span>
          <span className="card-cta">
            View project <span aria-hidden="true">→</span>
          </span>
        </span>
      </motion.button>
    </motion.div>
  );
}
