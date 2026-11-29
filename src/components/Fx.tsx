import { motion, useScroll, useSpring } from "framer-motion";

// Thin multicolour bar at the top that fills as you scroll.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  return <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />;
}

// Heading whose letters rise into place when scrolled into view.
export function SplitTitle({ text }: { text: string }) {
  return (
    <motion.h2
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-40px" }}
      transition={{ staggerChildren: 0.03 }}
    >
      {text.split("").map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="split-ch"
          variants={{
            hidden: { y: "0.9em", opacity: 0, rotate: 8 },
            show: { y: 0, opacity: 1, rotate: 0, transition: { type: "spring", stiffness: 260, damping: 20 } },
          }}
        >
          {ch === " " ? " " : ch}
        </motion.span>
      ))}
    </motion.h2>
  );
}
