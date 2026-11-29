import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EmbeddingField from "./components/EmbeddingField";
import Nav from "./components/Nav";
import AskMe from "./components/AskMe";
import { ScrollProgress, SplitTitle } from "./components/Fx";
import Projects from "./components/Projects";
import Reveal from "./components/Reveal";
import { about, contact, intro, profile, skills } from "./data";

function SectionHead({ index, title }: { index: string; title: string }) {
  return (
    <Reveal>
      <div className="section-head">
        <span className="eyebrow">{index}</span>
        <SplitTitle text={title} />
      </div>
    </Reveal>
  );
}

export default function App() {
  const [copied, setCopied] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    if (!resumeOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setResumeOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [resumeOpen]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const stagger = (i: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: 0.1 + i * 0.12, ease: [0.22, 1, 0.36, 1] },
  });

  return (
    <>
      <ScrollProgress />
      <EmbeddingField />
      <Nav />

      <main id="top">
        <section id="about" className="hero">
          <motion.p className="eyebrow" {...stagger(0)}>
            <span className="status-dot" /> {profile.status}
            <span className="eyebrow-sep">{profile.school} · {profile.year}</span>
          </motion.p>
          <motion.h1 {...stagger(1)}>{profile.name}</motion.h1>
          <motion.p className="hero-intro" {...stagger(2)}>
            {intro}
          </motion.p>
          <motion.div className="hero-grid" {...stagger(3)}>
            <AskMe />
            <div className="about-text">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              <div className="hero-cta">
                <a className="btn btn-solid" href="#projects">
                  See my work
                </a>
                {profile.resumeUrl && (
                  <button className="btn" onClick={() => setResumeOpen(true)}>
                    Résumé
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </section>

        <section id="skills" className="section">
          <SectionHead index="01" title="Skills" />
          <Reveal>
            <div className="skill-group">
              <motion.div
                className="chips"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true }}
                transition={{ staggerChildren: 0.07, delayChildren: 0.15 }}
              >
                {skills.map((s) => (
                  <motion.span
                    className="chip"
                    key={s}
                    variants={{ hidden: { opacity: 0, scale: 0.6, y: 10 }, show: { opacity: 1, scale: 1, y: 0 } }}
                    transition={{ type: "spring", stiffness: 380, damping: 18 }}
                    whileHover={{ y: -3, rotate: -2 }}
                  >
                    {s}
                  </motion.span>
                ))}
              </motion.div>
            </div>
          </Reveal>
        </section>

        <section id="projects" className="section">
          <SectionHead index="02" title="Selected projects" />
          <Reveal>
            <Projects />
          </Reveal>
        </section>

        <section id="contact" className="section contact">
          <SectionHead index="03" title="Let's talk" />
          <Reveal>
            <p className="contact-blurb">{contact.blurb}</p>
            <div className="contact-email">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <button className="btn" onClick={copyEmail}>
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <ul className="socials">
              {contact.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer">
                    {s.label} ↗
                  </a>
                </li>
              ))}
              {profile.resumeUrl && (
                <li>
                  <button className="link-btn" onClick={() => setResumeOpen(true)}>
                    Résumé
                  </button>
                </li>
              )}
            </ul>
          </Reveal>
        </section>
      </main>

      <AnimatePresence>
        {resumeOpen && (
          <motion.div
            className="viewer viewer-doc"
            role="dialog"
            aria-modal="true"
            aria-label="Résumé"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResumeOpen(false)}
          >
            <div className="viewer-bar viewer-bar-top" onClick={(e) => e.stopPropagation()}>
              <a className="btn" href={profile.resumeUrl} download="Asmii_Shripad_Resume.pdf">
                Download PDF
              </a>
              <button className="btn btn-solid" onClick={() => setResumeOpen(false)} autoFocus>
                Close
              </button>
            </div>
            <motion.img
              src={profile.resumeImage}
              alt={`${profile.name} — résumé`}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="footer">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built with React &amp; Framer Motion</span>
      </footer>
    </>
  );
}
