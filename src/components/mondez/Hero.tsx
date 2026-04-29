import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import hero from "@/assets/imgur/hero-bg.webp";
import logo from "@/assets/mondez-logo-full.webp";

const TITLE_WORDS = ["O", "Silêncio", "do", "Bom", "Design."];

export const Hero = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.3]);

  const ease = [0.76, 0, 0.24, 1] as const;
  // Title reveals slowly, word by word. Subtitle only appears AFTER the title completes.
  const TITLE_DELAY = 1.7;
  const TITLE_STAGGER = 0.22;
  const TITLE_DURATION = 1.1;
  // Subtitle absolute delay = TITLE_DELAY + (words-1) * stagger + duration buffer
  const SUBTITLE_DELAY = TITLE_DELAY + (TITLE_WORDS.length - 1) * TITLE_STAGGER + TITLE_DURATION * 0.7;

  const stagger = { hidden: {}, show: { transition: { delayChildren: TITLE_DELAY } } };
  const wordWrap = {
    hidden: {},
    show: { transition: { staggerChildren: TITLE_STAGGER, delayChildren: TITLE_DELAY } },
  };
  const wordItem = {
    hidden: { y: "110%" },
    show: { y: "0%", transition: { duration: TITLE_DURATION, ease } },
  };
  const fadeUp = {
    hidden: { y: 30, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 1.1, ease } },
  };
  const subtitle = {
    hidden: { y: 30, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 1.4, ease, delay: SUBTITLE_DELAY } },
  };

  return (
    <section ref={ref} className="relative h-screen w-full overflow-hidden bg-ink">
      <motion.div style={{ y }} className="absolute inset-0 h-[120%]">
        <motion.img
          src={hero}
          alt="Sala de estar de alto padrão com mobiliário Mondez em Caxias do Sul"
          width={1920}
          height={1080}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 4, ease: [0.76, 0, 0.24, 1] }}
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <motion.div style={{ opacity }} className="absolute inset-0 bg-black/60" />
      </motion.div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        <motion.p variants={fadeUp} className="font-sans text-[10px] tracking-[0.4em] text-brass mb-6">
          CAXIAS DO SUL, RS
        </motion.p>
        <motion.h1
          variants={wordWrap}
          className="font-serif text-5xl sm:text-6xl md:text-8xl text-alabaster font-light leading-[1.05] max-w-5xl"
          style={{ fontFamily: '"Playfair Display", serif' }}
        >
          {TITLE_WORDS.map((w, i) => (
            <span key={i} className="mr-3 md:mr-5 inline-block overflow-hidden align-bottom">
              <motion.span variants={wordItem} className="inline-block">
                {w}
              </motion.span>
            </span>
          ))}
        </motion.h1>
        <motion.div
          variants={subtitle}
          className="mt-12 h-[1px] w-24 origin-center bg-[#A38A58]/60"
        />
        <motion.p
          variants={subtitle}
          className="mt-10 max-w-md font-sans text-sm font-light leading-relaxed tracking-wide text-alabaster/70"
        >
          Curadoria autoral de mobiliário de alto padrão. Peças à pronta entrega e projetos sob medida na Serra Gaúcha.
        </motion.p>
      </motion.div>

      <span className="absolute bottom-12 left-12 z-10 origin-left rotate-90 font-sans text-[9px] tracking-[0.3em] text-alabaster/50">
        SCROLL PARA DESCOBRIR
      </span>

      <header className="absolute top-0 left-0 z-20 flex w-full items-center justify-between px-6 py-6 md:px-10 md:py-8">
        <img
          src={logo}
          alt="Mondez Mobiliário"
          className="h-12 md:h-16 w-auto"
        />
        <nav className="hidden items-center gap-10 md:flex">
          <a
            href="#colecoes"
            data-cursor="hover"
            className="font-sans text-[10px] uppercase tracking-[0.3em] text-white/70 transition-colors hover:text-[#A38A58]"
          >
            Coleções
          </a>
          <a
            href="#showroom"
            data-cursor="hover"
            className="font-sans text-[10px] uppercase tracking-[0.3em] text-white/70 transition-colors hover:text-[#A38A58]"
          >
            Showroom
          </a>
          <a
            href="https://wa.me/555499923786"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="hover"
            className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#A38A58] transition-colors hover:text-white"
          >
            Consultoria
          </a>
        </nav>
      </header>
    </section>
  );
};
