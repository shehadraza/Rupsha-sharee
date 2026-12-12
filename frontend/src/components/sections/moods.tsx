
"use client";

import { useEffect, useRef } from "react";
import styles from "./moods.module.css";

const collections = [
  {
    name: "The Royal Edit",
    subtitle: "GRACE IN EVERY THREAD",
    image: "/images/moods/royal-edit.png",
  },
  {
    name: "The Heritage Edit",
    subtitle: "ROOTED IN TRADITION",
    image: "/images/moods/heritage-edit.png",
  },
  {
    name: "The Festive Edit",
    subtitle: "MADE FOR CELEBRATION",
    image: "/images/moods/festive-edit.png",
  },
  {
    name: "The Modern Edit",
    subtitle: "TIMELESSLY YOURS",
    image: "/images/moods/modern-edit.png",
  },
  {
    name: "The Classic Edit",
    subtitle: "AN ETERNAL CLASSIC",
    image: "/images/moods/classic-edit.png",
  },
  {
    name: "The Bridal Edit",
    subtitle: "A MOMENT TO REMEMBER",
    image: "/images/moods/bridal-edit.png",
  },
];

export default function Moods() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const cards = section.querySelectorAll(`.${styles.card}`);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cards.forEach((card) => card.classList.add(styles.visible));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Array.from(cards).indexOf(entry.target);

            window.setTimeout(() => {
              entry.target.classList.add(styles.visible);
            }, index * 100);

            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
      }
    );

    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      id="by-the-loom"
    >
      <div className={styles.container}>
        <div className={styles.headingRow}>
          <div className={styles.headingContent}>
            <span className={styles.eyebrow}>
              DISCOVER THE COLLECTION
            </span>

            <h2>
              Six Moods.
              <br />
              <span>Timeless Drapes.</span>
            </h2>
          </div>

          <div className={styles.description}>
            <span className={styles.goldLine} />

            <p>
              From the richness of heritage to the beauty of
              modern expression, discover six moods woven
              into timeless silk stories.
            </p>

            <span className={styles.descriptionBottom}>
              WOVEN WITH HERITAGE · RUPSHA
            </span>
          </div>
        </div>

        <div className={styles.gallery}>
          {collections.map((collection, index) => (
            <article className={styles.card} key={collection.name}>
              <div className={styles.imageFrame}>
                <img
                  src={collection.image}
                  alt={`${collection.name} silk saree collection`}
                  loading="lazy"
                />

                <span className={styles.imageNumber}>
                  0{index + 1}
                </span>
              </div>

              <div className={styles.cardInfo}>
                <span className={styles.cardSubtitle}>
                  {collection.subtitle}
                </span>

                <h3>{collection.name}</h3>
              </div>
            </article>
          ))}
        </div>

        <div className={styles.galleryFooter}>
          <span>THE RUPSHA COLLECTION</span>

          <span className={styles.footerDecoration}>✦</span>

          <span>01 — 06</span>
        </div>
      </div>
    </section>
  );
}
