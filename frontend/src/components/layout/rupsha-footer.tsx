
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./rupsha-footer.module.css";

gsap.registerPlugin(ScrollTrigger);

const brandLetters = "RUPSHA".split("");

function FooterMarquee() {
  return (
    <div className={styles.footerMarquee} aria-label="Rupsha luxury silk">
      <div className={styles.footerMarqueeTrack}>
        {[0, 1].map((copy) => (
          <div
            className={styles.footerMarqueeGroup}
            key={copy}
            aria-hidden={copy === 1}
          >
            <span>RUPSHA</span>
            <i>✦</i>
            <span>THE ART OF SILK</span>
            <i>✦</i>
            <span>WOVEN WITH HERITAGE</span>
            <i>✦</i>
            <span>RUPSHA</span>
            <i>✦</i>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function RupshaFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const footer = footerRef.current;

    if (!footer) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footerReveal",
        { y: 35, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footer,
            start: "top 78%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".footerWatermark",
        { opacity: 0, scale: 0.94 },
        {
          opacity: 1,
          scale: 1,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: {
            trigger: footer,
            start: "top 85%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".footerThread",
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: 1.8,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: footer,
            start: "top 80%",
            once: true,
          },
        }
      );
    }, footer);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      className={styles.footer}
      id="the-house"
      ref={footerRef}
    >
      <div
        className={`${styles.footerWatermark} footerWatermark`}
        aria-hidden="true"
      >
        RUPSHA
      </div>

      <div
        className={`${styles.footerThread} footerThread`}
        aria-hidden="true"
      />

      <div className={styles.footerTop}>
        <div className={`${styles.brandArea} footerReveal`}>
          <span className={styles.brandEyebrow}>
            THE HOUSE OF TIMELESS SILK
          </span>

          <motion.button
            type="button"
            className={styles.footerBrand}
            onClick={() => setIsExpanded((previous) => !previous)}
            aria-expanded={isExpanded}
            aria-controls="rupsha-brand-expansion"
            whileHover={{ letterSpacing: "0.32em" }}
            whileTap={{ scale: 0.97 }}
          >
            RUPSHA
            <span className={styles.brandToggle}>
              {isExpanded ? "−" : "+"}
            </span>
          </motion.button>

          <span className={styles.brandHint}>
            {isExpanded ? "CLOSE THE HOUSE" : "DISCOVER THE HOUSE"}
          </span>
        </div>

        <p className="footerReveal">
          Woven with heritage.
          <br />
          Draped for today.
        </p>

        <a className="footerReveal" href="#top">
          BACK TO TOP <span>↑</span>
        </a>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.section
            id="rupsha-brand-expansion"
            className={styles.expandedBrand}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: {
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1],
              },
              opacity: { duration: 0.5 },
            }}
          >
            <div className={styles.expandedInner}>
              <div className={styles.expandedDecoration}>
                <span />
                <i>✦</i>
                <span />
              </div>

              <motion.div
                className={styles.expandedWordmark}
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.12,
                      delayChildren: 0.2,
                    },
                  },
                }}
              >
                {brandLetters.map((letter, index) => (
                  <motion.span
                    key={`${letter}-${index}`}
                    variants={{
                      hidden: {
                        opacity: 0,
                        y: 55,
                        rotateX: -70,
                      },
                      visible: {
                        opacity: 1,
                        y: 0,
                        rotateX: 0,
                        transition: {
                          duration: 0.8,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      },
                    }}
                  >
                    {letter}
                  </motion.span>
                ))}
              </motion.div>

              <motion.p
                className={styles.expandedEyebrow}
                initial={{ opacity: 0, letterSpacing: "0.5em" }}
                animate={{ opacity: 1, letterSpacing: "0.3em" }}
                transition={{ delay: 0.8, duration: 1 }}
              >
                WOVEN WITH HERITAGE
              </motion.p>

              <motion.p
                className={styles.expandedDescription}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1, duration: 0.8 }}
              >
                Every thread carries a story.
                Every drape holds a tradition.
                Discover the timeless beauty of silk,
                thoughtfully woven for the modern woman.
              </motion.p>

              <motion.div
                className={styles.expandedLine}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  delay: 0.8,
                  duration: 1.4,
                  ease: "easeInOut",
                }}
              />

              <motion.a
                href="#the-look"
                className={styles.expandedLink}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.6 }}
              >
                EXPLORE THE COLLECTION <span>↗</span>
              </motion.a>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <div className={styles.footerColumns}>
        <div className="footerReveal">
          <small>THE HOUSE</small>
          <a href="#by-the-loom">Our story</a>
          <a href="#the-look">The collection</a>
          <a href="#bridal">Bridal edit</a>
        </div>

        <div className="footerReveal">
          <small>DISCOVER</small>
          <a href="#pick-a-silk">Pick a silk</a>
          <a href="#the-rail">The showroom</a>
          <a href="#devotion">Editorial</a>
        </div>

        <div className="footerReveal">
          <small>CONNECT</small>
          <a href="mailto:hello@rupsha.com">Get in touch</a>
          <a href="#the-house">Instagram ↗</a>
          <a href="#the-house">Facebook ↗</a>
        </div>

        <div className={`${styles.footerSignoff} footerReveal`}>
          A legacy of silk.
          <br />
          <em>A lifetime of stories.</em>
        </div>
      </div>

      {/* THIN MOVING TICKER INSIDE FOOTER */}
      <div className="footerReveal">
        <FooterMarquee />
      </div>

      <div className={`${styles.footerBottom} footerReveal`}>
        <span>© RUPSHA 2026. ALL RIGHTS RESERVED.</span>
        <span>DESIGNED AND DEVELOPED BY SHEHAD RAZA.</span>
        <span>CRAFTED WITH CARE · BANGLADESH</span>
      </div>
    </footer>
  );
}
