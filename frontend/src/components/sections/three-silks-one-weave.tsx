
"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./three-silks-one-weave.module.css";

type Silk = {
  id: string;
  name: string;
  color: string;
};

const SILKS: Silk[] = [
  { id: "neelam", name: "Neelam Zari Stripe", color: "#a0522d" },
  { id: "koorai", name: "Koorai Madras Checks", color: "#1f2a6b" },
  { id: "ivory", name: "Ivory Kanchi Silk", color: "#e7dcc8" },
  { id: "tissue", name: "Gold Tissue", color: "#c79a2e" },
  { id: "magenta", name: "Magenta Shot Silk", color: "#c2185b" },
  { id: "mustard", name: "Mustard Zari", color: "#d4a017" },
  { id: "saffron", name: "Saffron Stripe", color: "#e07b00" },
  { id: "emerald", name: "Emerald Pattu", color: "#1b6b4a" },
  { id: "ruby", name: "Ruby Border", color: "#a3123f" },
];

const createWavePath = (time: number, index: number) => {
  const points: string[] = [];
  const centerY = 95 + index * 75;
  const amplitude = 30 + index * 3;
  const frequency = 0.007;

  for (let x = 0; x <= 1200; x += 4) {
    const primary = Math.sin(
      x * frequency + time + index * 1.25
    );

    const secondary = Math.sin(
      x * frequency * 1.65 - time * 0.7 + index * 0.8
    );

    const tertiary = Math.sin(
      x * 0.003 + time * 0.45 + index
    );

    const y =
      centerY +
      primary * amplitude +
      secondary * 12 +
      tertiary * 5;

    points.push(
      `${x === 0 ? "M" : "L"} ${x} ${y.toFixed(2)}`
    );
  }

  return points.join(" ");
};

export default function ThreeSilksOneWeave() {
  const [selectedSilks, setSelectedSilks] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const selectedRef = useRef<string[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeSilks = selectedSilks
    .map((id) => SILKS.find((silk) => silk.id === id))
    .filter((silk): silk is Silk => Boolean(silk));

  useEffect(() => {
    selectedRef.current = selectedSilks;
  }, [selectedSilks]);

  useEffect(() => {
    let animationFrame = 0;
    let startTime = 0;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;

      const elapsed = (timestamp - startTime) * 0.00055;

      for (let index = 0; index < 3; index++) {
        const path = pathRefs.current[index];

        if (!path) continue;

        if (!selectedRef.current[index]) {
          path.style.opacity = "0";
          continue;
        }

        path.style.opacity = "1";
        path.setAttribute("d", createWavePath(elapsed, index));
      }

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);

    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }

    toastTimer.current = setTimeout(() => {
      setToast("");
    }, 2200);
  };

  const toggleSilk = (silk: Silk) => {
    setSelectedSilks((current) => {
      if (current.includes(silk.id)) {
        return current.filter((id) => id !== silk.id);
      }

      if (current.length >= 3) {
        showToast("You can select up to three silks.");
        return current;
      }

      return [...current, silk.id];
    });
  };

  const remaining = 3 - selectedSilks.length;

  return (
    <section
      className={styles.weave}
      id="three-silks-one-weave"
    >
      <div className={styles.weaveInner}>
        <header className={styles.heading}>
          <span className={styles.eyebrow}>
            THE ART OF WEAVING
          </span>

          <h2>
            Three silks, <em>one weave.</em>
          </h2>

          <p>
            Choose three colours and watch them come together
            in a flowing composition.
          </p>
        </header>

        <div className={styles.weaveStage}>
          <div className={styles.stageTop}>
            <span>RUPSHA TEXTILE COLLECTION</span>
            <span>COLOUR STUDY — 001</span>
          </div>

          <div className={styles.waveCanvas}>
            <svg
              className={styles.waveSvg}
              viewBox="0 0 1200 340"
              preserveAspectRatio="none"
              role="img"
              aria-label="Three animated silk waves"
            >
              {Array.from({ length: 3 }).map((_, index) => (
                <path
                  key={index}
                  ref={(element) => {
                    pathRefs.current[index] = element;
                  }}
                  className={styles.wavePath}
                  d=""
                  stroke={activeSilks[index]?.color ?? "transparent"}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  style={{
                    opacity: 0,
                    transition: "stroke 0.35s ease, opacity 0.35s ease",
                  }}
                />
              ))}
            </svg>
          </div>

          <div className={styles.stageBottom}>
            <span>TRADITION MEETS ARTISTRY</span>
            <span>{selectedSilks.length} / 3 SILKS SELECTED</span>
          </div>
        </div>

        <div className={styles.selectionArea}>
          <div className={styles.selectionHeader}>
            <div>
              <span className={styles.selectionEyebrow}>
                CREATE YOUR COMBINATION
              </span>

              <h3>
                Choose your <em>silks.</em>
              </h3>
            </div>

            <span className={styles.remaining}>
              {remaining === 0
                ? "WEAVE COMPLETE"
                : `${remaining} MORE TO WEAVE`}
            </span>
          </div>

          <div className={styles.silkOptions}>
            {SILKS.map((silk, index) => {
              const isSelected = selectedSilks.includes(silk.id);

              return (
                <button
                  key={silk.id}
                  type="button"
                  className={`${styles.silkOption} ${
                    isSelected ? styles.selected : ""
                  }`}
                  onClick={() => toggleSilk(silk)}
                  aria-pressed={isSelected}
                >
                  <span
                    className={styles.swatch}
                    style={{ backgroundColor: silk.color }}
                  >
                    {isSelected && (
                      <span className={styles.check}>✓</span>
                    )}
                  </span>

                  <span className={styles.silkName}>
                    {silk.name}
                  </span>

                  <span className={styles.silkNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={styles.selectedArea}>
            <div className={styles.selectedColours}>
              {activeSilks.length === 0 ? (
                <span className={styles.emptyText}>
                  Choose a silk to begin your weave.
                </span>
              ) : (
                activeSilks.map((silk) => (
                  <span
                    key={silk.id}
                    className={styles.selectedItem}
                  >
                    <i style={{ backgroundColor: silk.color }} />
                    {silk.name}
                  </span>
                ))
              )}
            </div>

            <span className={styles.selectionNote}>
              {selectedSilks.length === 3
                ? "THREE SILKS · ONE CREATION"
                : "SELECT UP TO THREE COLOURS"}
            </span>
          </div>
        </div>

        <div
          className={`${styles.toast} ${
            toast ? styles.toastVisible : ""
          }`}
          role="status"
          aria-live="polite"
        >
          {toast}
        </div>
      </div>
    </section>
  );
}
