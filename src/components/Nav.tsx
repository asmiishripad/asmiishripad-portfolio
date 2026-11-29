import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { profile } from "../data";

const LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

export default function Nav() {
  const [active, setActive] = useState("");
  const [theme, setTheme] = useState<string | null>(() => document.documentElement.dataset.theme ?? null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const isDark =
      theme === "dark" || (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const next = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
  };

  return (
    <header className="nav">
      <a href="#top" className="nav-mark" aria-label="Back to top">
        {profile.initials}
      </a>
      <nav aria-label="Sections">
        {LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} className={active === l.id ? "is-active" : ""}>
            {active === l.id && <motion.span layoutId="nav-dot" className="nav-dot" />}
            {l.label}
          </a>
        ))}
      </nav>
      <button className="theme-toggle" onClick={toggle} aria-label="Toggle colour theme">
        <span />
      </button>
    </header>
  );
}
