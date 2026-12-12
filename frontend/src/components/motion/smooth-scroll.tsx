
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
      lerp: 0.08,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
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
    window.addEventListener("resize", refreshScroll);

    document.fonts.ready.then(() => {
      refreshScroll();
    });

    const refreshTimer = window.setTimeout(refreshScroll, 500);

    return () => {
      window.removeEventListener("load", refreshScroll);
      window.removeEventListener("resize", refreshScroll);

      window.clearTimeout(refreshTimer);

      lenis.off("scroll", updateScroll);
      lenis.destroy();

      gsap.ticker.remove(raf);
    };
  }, []);

  return <>{children}</>;
}
