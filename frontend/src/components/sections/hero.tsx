
"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./hero.module.css";

const scenes = [
  {
    time: 0,
    eyebrow: "THE ART OF INDIAN SILK",
    title: "Woven with Heritage.",
    description: "Every thread carries a story. Every drape holds a legacy.",
  },
  {
    time: 4,
    eyebrow: "A LEGACY OF CRAFT",
    title: "Crafted to be Timeless.",
    description: "Discover the beauty of traditional craftsmanship.",
  },
  {
    time: 8,
    eyebrow: "THE BEAUTY OF EVERY DRAPE",
    title: "Elegance in Every Thread.",
    description: "An expression of grace, culture and individuality.",
  },
  {
    time: 12,
    eyebrow: "RUPSHA — THE SILK EDIT",
    title: "Tradition, Reimagined.",
    description: "A timeless celebration of the woman you are.",
  },
];

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeScene, setActiveScene] = useState(0);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    const updateScene = () => {
      const currentTime = video.currentTime;

      let nextScene = 0;

      scenes.forEach((scene, index) => {
        if (currentTime >= scene.time) {
          nextScene = index;
        }
      });

      setActiveScene((previous) =>
        previous === nextScene ? previous : nextScene
      );
    };

    video.addEventListener("timeupdate", updateScene);

    const startVideo = () => {
      video.play().catch(() => {
        // Browser may require the user to start playback.
      });
    };

    if (video.readyState >= 2) {
      startVideo();
    } else {
      video.addEventListener("canplay", startVideo, { once: true });
    }

    return () => {
      video.removeEventListener("timeupdate", updateScene);
      video.removeEventListener("canplay", startVideo);
    };
  }, []);

  const scene = scenes[activeScene];

  return (
    <section className={styles.hero} id="home">
      <video
        ref={videoRef}
        className={styles.video}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      >
        <source
          src="/videos/RUPSHA-Luxury-Silk-Hero.mp4"
          type="video/mp4"
        />
      </video>

      <div className={styles.overlay} />

      <div className={styles.content}>
        <div className={styles.brandMark}>RUPSHA</div>

        <div className={styles.textStage}>
          <div key={activeScene} className={styles.sceneText}>
            <span className={styles.eyebrow}>
              {scene.eyebrow}
            </span>

            <h1>{scene.title}</h1>

            <p>{scene.description}</p>
          </div>
        </div>

        <a href="#by-the-loom" className={styles.exploreButton}>
          EXPLORE THE COLLECTION
          <span>↗</span>
        </a>
      </div>

      <div className={styles.bottomLabel}>
        <span>THE WORLD OF RUPSHA</span>
        <span>01 — 04</span>
      </div>
    </section>
  );
}
