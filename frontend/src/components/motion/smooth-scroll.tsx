
"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.06,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.8,
      touchMultiplier: 1,
      anchors: true,
      autoRaf: false,
    });

    const updateScroll = () => {
      ScrollTrigger.update();
    };

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", updateScroll);

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const refreshScroll = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener("load", refreshScroll);

    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.removeEventListener("load", refreshScroll);

      lenis.off("scroll", updateScroll);
      lenis.destroy();

      gsap.ticker.remove(raf);
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.vars.id === "global-smooth-scroll") {
          trigger.kill();
        }
      });
    };
  }, []);

  return <>{children}</>;
}
