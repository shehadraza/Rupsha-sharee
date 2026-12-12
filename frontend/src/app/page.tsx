
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import RupshaFooter from "@/components/layout/rupsha-footer";
import OfferTicker from "@/components/layout/offer-ticker";

import Hero from "@/components/sections/hero";
import Moods from "@/components/sections/moods";
import TryTheLook from "@/components/sections/try-the-look";
import PickASilk from "@/components/sections/pick-a-silk";
import EverySilkOnRail from "@/components/sections/every-silk-on-rail";
import FeelTheDrape from "@/components/sections/feel-the-drape";
import SilkInMotion from "@/components/sections/silk-in-motion";
import BridalCollection from "@/components/sections/bridal-collection";
import ThreeSilksOneWeave from "@/components/sections/three-silks-one-weave";

gsap.registerPlugin(ScrollTrigger);

const sectionTransition = {
  duration: 0.7,
  ease: [0.22, 1, 0.36, 1] as const,
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  const progressFillRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);

  // Loading intro
  useEffect(() => {
    document.body.style.overflow = "hidden";

    const loadingTimer = window.setTimeout(() => {
      setIsLoading(false);
    }, 1700);

    return () => {
      window.clearTimeout(loadingTimer);
      document.body.style.overflow = "";
    };
  }, []);

  // Start Lenis after loading screen finishes
  useEffect(() => {
    if (isLoading) return;

    const lenis = new Lenis({
      duration: 0.75,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.2,
      autoRaf: false,
    });

    const updateScroll = ({ progress }: { progress: number }) => {
      const percentage = Math.round(progress * 100);

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleY(${progress})`;
      }

      if (progressTextRef.current) {
        progressTextRef.current.textContent = String(percentage).padStart(
          2,
          "0"
        );
      }

      ScrollTrigger.update();
    };

    lenis.on("scroll", updateScroll);

    let animationFrame = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      animationFrame = requestAnimationFrame(raf);
    };

    animationFrame = requestAnimationFrame(raf);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 100);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.clearTimeout(refreshTimer);
      lenis.off("scroll", updateScroll);
      lenis.destroy();
    };
  }, [isLoading]);

  return (
    <>
      {/* RUPSHA LOADING INTRO */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#f2eee5]"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: {
                duration: 0.8,
                ease: [0.76, 0, 0.24, 1],
              },
            }}
          >
            <motion.div
              className="flex flex-col items-center"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            >
              <motion.h1
                className="font-serif text-4xl tracking-[0.32em] text-[#1d3a2e] sm:text-5xl"
                initial={{ letterSpacing: "0.55em", opacity: 0 }}
                animate={{ letterSpacing: "0.32em", opacity: 1 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              >
                RUPSHA
              </motion.h1>

              <motion.p
                className="mt-4 text-[9px] uppercase tracking-[0.42em] text-[#9b8060]"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 0.8, y: 0 }}
                transition={{ delay: 0.35, duration: 0.7 }}
              >
                The Art of Wearing Silk
              </motion.p>
            </motion.div>

            <div className="mt-12 h-[1px] w-36 overflow-hidden bg-[#d9d0c1]">
              <motion.div
                className="h-full w-full origin-left bg-[#1d3a2e]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: 1.45,
                  ease: [0.65, 0, 0.35, 1],
                }}
              />
            </div>

            <motion.span
              className="mt-4 text-[8px] tracking-[0.3em] text-[#9b8060]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              A WORLD OF TIMELESS ELEGANCE
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIXED SCROLL PROGRESS AND PROJECT CREDIT */}
      <motion.aside
        className="fixed right-3 top-1/2 z-[100] hidden -translate-y-1/2 flex-col items-center gap-4 sm:flex md:right-6"
        initial={{ opacity: 0, x: 12 }}
        animate={{
          opacity: isLoading ? 0 : 1,
          x: isLoading ? 12 : 0,
        }}
        transition={{ duration: 0.7, delay: 0.2 }}
        aria-label="Page scroll progress and project credit"
      >
        <span
          ref={progressTextRef}
          className="font-serif text-[10px] tracking-wider text-[#1d3a2e]"
        >
          00
        </span>

        <div className="relative h-28 w-[2px] overflow-hidden rounded-full bg-[#d7cbb9]">
          <div
            ref={progressFillRef}
            className="absolute inset-0 origin-top rounded-full bg-[#9b8060]"
            style={{ transform: "scaleY(0)" }}
          />
        </div>

        <span className="font-serif text-[10px] tracking-wider text-[#1d3a2e]">
          100
        </span>

        <div className="my-1 h-8 w-px bg-[#c6b69f]" />

        <span
          className="whitespace-nowrap text-[7px] font-medium uppercase tracking-[0.18em] text-[#8e7965]"
          style={{
            writingMode: "vertical-rl",
            transform: "rotate(180deg)",
          }}
        >
          Developed by Shehad · RUPSHA is a fictional brand created for this demo project
        </span>
      </motion.aside>

      {/* HOMEPAGE SECTIONS */}
      <motion.main
        id="top"
        className="relative"
        initial={{ opacity: 0 }}
        animate={{ opacity: isLoading ? 0 : 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{
            opacity: isLoading ? 0 : 1,
            y: isLoading ? 12 : 0,
          }}
          transition={{
            duration: 0.85,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <Hero />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <Moods />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <TryTheLook />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <PickASilk />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <EverySilkOnRail />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <FeelTheDrape />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <SilkInMotion />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <BridalCollection />
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={sectionTransition}
        >
          <ThreeSilksOneWeave />
        </motion.section>
      </motion.main>

      {/* FIXED BOTTOM OFFER TICKER */}
      <OfferTicker />

      {/* RUPSHA FOOTER */}
      <RupshaFooter />
       <OfferTicker />
    </>
  );
}
