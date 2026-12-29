"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export default function HeroParallax() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const slowRise = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const reverseRise = useTransform(scrollYProgress, [0, 1], [0, -95]);
  const fade = useTransform(scrollYProgress, [0, 0.82, 1], [1, 0.55, 0]);

  if (reduceMotion) return <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><div className="cb-parallax-glow cb-parallax-glow-one" /><div className="cb-parallax-glow cb-parallax-glow-two" /></div>;

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div className="cb-parallax-glow cb-parallax-glow-one" style={{ y: slowRise, opacity: fade }} />
      <motion.div className="cb-parallax-glow cb-parallax-glow-two" style={{ y: reverseRise, opacity: fade }} />
      <motion.div className="cb-parallax-orbit" style={{ y: slowRise }} />
      <motion.div className="cb-parallax-note cb-parallax-note-one" style={{ y: reverseRise }}>♪</motion.div>
      <motion.div className="cb-parallax-note cb-parallax-note-two" style={{ y: slowRise }}>♫</motion.div>
      <motion.div className="cb-parallax-note cb-parallax-note-three" style={{ y: reverseRise }}>♬</motion.div>
    </div>
  );
}
