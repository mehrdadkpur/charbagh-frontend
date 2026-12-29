"use client";

import { ReactNode, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

type ScrollRevealProps = { children: ReactNode; delay?: number };

export default function ScrollReveal({ children, delay = 0 }: ScrollRevealProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.1, margin: "0px 0px -55px 0px" });

  return (
    <motion.div
      ref={ref}
      className={`scroll-reveal${isInView ? " is-visible" : ""}`}
      initial={reduceMotion ? false : { opacity: 0, y: 42, scale: 0.985, filter: "blur(7px)" }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.1, margin: "0px 0px -55px 0px" }}
      transition={{ duration: 0.95, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
