import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export const Cursor = () => {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });
  const [hover, setHover] = useState(false);
  const [label, setLabel] = useState("EXPLORAR");

  useEffect(() => {
    // Skip on touch / coarse pointer devices — saves a global mousemove + mouseover listener.
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

    const move = (e: MouseEvent) => { x.set(e.clientX); y.set(e.clientY); };
    const over = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      const interactive = t.closest('a,button,[role="button"],.cursor-magnetic,[data-cursor]');
      if (interactive) {
        setHover(true);
        const custom = (interactive as HTMLElement).dataset?.cursor;
        setLabel(custom || "EXPLORAR");
      } else setHover(false);
    };
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", over, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
    };
  }, [x, y]);

  return (
    <motion.div
      className="pointer-events-none fixed left-0 top-0 z-[200] flex items-center justify-center rounded-full"
      style={{
        x: sx, y: sy,
        translateX: "-50%", translateY: "-50%",
        mixBlendMode: "difference",
        backgroundColor: "#F4F3EF",
      }}
      animate={{ width: hover ? 96 : 10, height: hover ? 96 : 10 }}
      transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.span
        className="font-sans text-[9px] tracking-[0.3em] text-ink"
        animate={{ opacity: hover ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      >
        {label}
      </motion.span>
    </motion.div>
  );
};
