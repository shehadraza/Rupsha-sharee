
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import styles from "./feel-the-drape.module.css";

const leftPhotos = [
  "drape-detail-01.jpg",
  "drape-detail-02.jpg",
  "drape-detail-03.jpg",
];

const rightPhotos = [
  "drape-detail-04.jpg",
  "drape-editorial-01.jpg",
  "drape-editorial-02.jpg",
];

const ease = [0.22, 1, 0.36, 1] as const;

function PhotoGallery({
  photos,
  side,
}: {
  photos: string[];
  side: "left" | "right";
}) {
  const [items, setItems] = useState(photos);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;

    const interval = window.setInterval(() => {
      setItems((current) => [...current.slice(1), current[0]]);
    }, 4200);

    return () => window.clearInterval(interval);
  }, [reduceMotion]);

  return (
    <div className={`${styles.gallery} ${styles[side]}`}>
      {items.map((photo, index) => (
        <motion.div
          layout
          key={photo}
          className={`${styles.photo} ${styles[`photo${index + 1}`]}`}
          transition={{ layout: { duration: 1.15, ease } }}
          whileHover={
            reduceMotion
              ? undefined
              : {
                  scale: 1.055,
                  rotateY: side === "left" ? 5 : -5,
                  z: 30,
                  transition: { duration: 0.5 },
                }
          }
        >
          <div className={styles.photoInner}>
            <img
              src={`/images/feel-the-drape/${photo}`}
              alt={`RUPSHA saree editorial ${photo}`}
              loading="lazy"
            />
            <div className={styles.photoOverlay} />
            <span className={styles.photoNumber}>
              R / 0{index + 1}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default function FeelTheDrape() {
  const reduceMotion = useReducedMotion();

  return (

  <section
    id="feel-the-drape"
    className={styles.section}
  >
      <div className={styles.backgroundGlow} />
      <div className={styles.backgroundGrid} />

      <motion.div
        className={styles.heading}
        initial={reduceMotion ? false : { opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1.1, ease }}
      >
        <span className={styles.eyebrow}>
          <i /> THE ART OF WEARING <i />
        </span>

        <h2>
          Feel the <em>Drape.</em>
        </h2>

        <p>
          A timeless expression of elegance, woven into every movement.
        </p>
      </motion.div>

      <div className={styles.stage}>
        <PhotoGallery photos={leftPhotos} side="left" />

        <div className={styles.centerStage}>
          <div className={styles.centerAura} />

          <motion.div
            className={styles.orbitOne}
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={{
              duration: 32,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <span />
          </motion.div>

          <motion.div
            className={styles.orbitTwo}
            animate={reduceMotion ? undefined : { rotate: -360 }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <span />
          </motion.div>

          <motion.div
            className={styles.videoCard}
            initial={
              reduceMotion ? false : { opacity: 0, scale: 0.94, y: 25 }
            }
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease }}
          >
            <div className={styles.videoOuter}>
              <div className={styles.videoInner}>
                <div className={styles.videoFrame}>
                  <video
                    src="/images/feel-the-drape/feel-the-drape-film.mp4"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    aria-label="RUPSHA luxury saree film"
                  />

                  <div className={styles.videoShade} />

                  <motion.span
                    className={styles.brandMark}
                    initial={reduceMotion ? false : { opacity: 0, y: -12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.3, delay: 0.4 }}
                  >
                    RUPSHA
                  </motion.span>

                  <div className={styles.videoTopLabel}>
                    <span>EST. IN ELEGANCE</span>
                    <span>COLLECTION FILM · 001</span>
                  </div>

                  <div className={styles.videoCaption}>
                    <span className={styles.captionEyebrow}>
                      THE ART OF WEARING
                    </span>

                    <h3>
                      Elegance in
                      <br />
                      <em>Every Fold.</em>
                    </h3>

                    <span className={styles.captionLine} />

                    <p>WOVEN WITH HERITAGE · RUPSHA</p>
                  </div>

                  <div className={styles.videoCorner}>
                    <span>01</span>
                    <span>THE DRAPE</span>
                  </div>

                  <motion.div
                    className={styles.lightSweep}
                    animate={
                      reduceMotion ? undefined : { x: ["-120%", "120%"] }
                    }
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      repeatDelay: 2,
                      ease: "easeInOut",
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className={styles.floatingDot}
            animate={
              reduceMotion
                ? undefined
                : {
                    y: [0, -15, 0],
                    opacity: [0.5, 1, 0.5],
                  }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <PhotoGallery photos={rightPhotos} side="right" />
      </div>

      <motion.div
        className={styles.bottomText}
        initial={reduceMotion ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.3 }}
      >
        <span />
        <p>Every fold tells a story. Make yours unforgettable.</p>
        <span />
      </motion.div>
    </section>
  );
}
