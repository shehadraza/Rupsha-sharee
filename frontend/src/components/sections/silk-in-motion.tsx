
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./silk-in-motion.module.css";

gsap.registerPlugin(ScrollTrigger);

const motionVideos = [
  {
    title: "The Art of Draping",
    category: "THE SIGNATURE EDIT",
    description: "Every fold tells a story of grace.",
    video: "/videos/silk-in-motion/rupsha-motion-01.mp4",
  },
  {
    title: "Silk in the Wind",
    category: "MOVEMENT & GRACE",
    description: "A beautiful rhythm, woven in silk.",
    video: "/videos/silk-in-motion/rupsha-motion-02.mp4",
  },
  {
    title: "A Royal Tradition",
    category: "HERITAGE COLLECTION",
    description: "Tradition, carried with quiet elegance.",
    video: "/videos/silk-in-motion/rupsha-motion-03.mp4",
  },
  {
    title: "The Bridal Story",
    category: "THE BRIDAL EDIT",
    description: "For a moment made unforgettable.",
    video: "/videos/silk-in-motion/rupsha-motion-04.mp4",
  },
  {
    title: "Golden Hour",
    category: "THE LIGHT EDIT",
    description: "Where soft light meets timeless beauty.",
    video: "/videos/silk-in-motion/rupsha-motion-05.mp4",
  },
  {
    title: "Elegance in Motion",
    category: "RUPSHA EXCLUSIVE",
    description: "An expression of effortless femininity.",
    video: "/videos/silk-in-motion/rupsha-motion-06.mp4",
  },
];

type MotionVideo = (typeof motionVideos)[number];

function MotionCard({
  item,
  index,
  onOpen,
}: {
  item: MotionVideo;
  index: number;
  onOpen: (index: number) => void;
}) {
  return (
    <article
      className={styles.motionCard}
      role="button"
      tabIndex={0}
      aria-label={`View ${item.title}`}
      onClick={() => onOpen(index)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(index);
        }
      }}
    >
      <div className={styles.motionMedia}>
        <video
          data-motion-video
          src={item.video}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          aria-hidden="true"
        />

        <span className={styles.motionCardShade} />

        <span className={styles.motionCardNumber}>
          {String(index + 1).padStart(2, "0")}
          <span> / 06</span>
        </span>

        <span className={styles.motionMediaLabel}>
          RUPSHA · SILK STORIES
        </span>

        <span className={styles.motionDiscover}>
          DISCOVER THE STORY <span>↗</span>
        </span>
      </div>

      <div className={styles.motionCardCopy}>
        <div className={styles.motionCardMeta}>
          <span>{item.category}</span>
          <span>{String(index + 1).padStart(2, "0")}</span>
        </div>

        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </article>
  );
}

export default function SilkInMotion() {
  const [opened, setOpened] = useState<number | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const openedRef = useRef<number | null>(null);

  openedRef.current = opened;

  const closeVideo = useCallback(() => {
    setOpened(null);
  }, []);

  // Keep only a small number of gallery videos playing.
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const videos = Array.from(
      section.querySelectorAll<HTMLVideoElement>(
        "[data-motion-video]",
      ),
    );

    const visibleVideos = new Map<
      HTMLVideoElement,
      number
    >();

    const isMobile = window.matchMedia(
      "(max-width: 768px)",
    );

    const getVideoLimit = () => (isMobile.matches ? 2 : 4);

    const updateVideos = () => {
      if (openedRef.current !== null) {
        videos.forEach((video) => video.pause());
        return;
      }

      const limit = getVideoLimit();

      const selectedVideos = Array.from(
        visibleVideos.entries(),
      )
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([video]) => video);

      const selectedSet = new Set(selectedVideos);

      videos.forEach((video) => {
        if (!selectedSet.has(video)) {
          video.pause();
        }
      });

      selectedVideos.forEach((video) => {
        if (video.paused) {
          video.play().catch(() => undefined);
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target as HTMLVideoElement;

          if (entry.isIntersecting) {
            visibleVideos.set(
              video,
              entry.intersectionRatio,
            );
          } else {
            visibleVideos.delete(video);
            video.pause();
          }
        });

        updateVideos();
      },
      {
        root: null,
        rootMargin: "0px",
        threshold: [0.1, 0.35, 0.6],
      },
    );

    videos.forEach((video) => observer.observe(video));

    const handleVisibilityChange = () => {
      if (document.hidden) {
        videos.forEach((video) => video.pause());
      } else {
        updateVideos();
      }
    };

    const handleResize = () => updateVideos();

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    window.addEventListener("resize", handleResize);

    return () => {
      observer.disconnect();

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );

      window.removeEventListener("resize", handleResize);

      videos.forEach((video) => video.pause());
      visibleVideos.clear();
    };
  }, []);

  // Animate the heading and gallery when the section appears.
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        "[data-motion-heading]",
        {
          y: 24,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true,
          },
        },
      );

      gsap.fromTo(
        "[data-motion-row]",
        {
          opacity: 0,
          y: 16,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            once: true,
          },
        },
      );
    }, section);

    return () => context.revert();
  }, []);

  // Pause gallery videos while the selected film is open.
  useEffect(() => {
    if (opened === null) return;

    const section = sectionRef.current;

    const galleryVideos =
      section?.querySelectorAll<HTMLVideoElement>(
        "[data-motion-video]",
      );

    galleryVideos?.forEach((video) => video.pause());

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const activeVideo = modalVideoRef.current;

    if (activeVideo) {
      activeVideo.currentTime = 0;
      activeVideo.play().catch(() => undefined);
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      activeVideo?.pause();
    };
  }, [opened]);

  // Close the film with Escape.
  useEffect(() => {
    if (opened === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeVideo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [opened, closeVideo]);

  return (
    <section
      className={styles.motionSection}
      id="silk-in-motion"
      ref={sectionRef}
    >
      <div data-motion-heading>
        <header className={styles.sectionHeading}>
          <span className={styles.eyebrow}>
            A LIVING CANVAS
          </span>

          <h2>
            Silk, in <em>motion.</em>
          </h2>
        </header>

        <div className={styles.motionIntro}>
          <p>
            Beyond the stillness of a photograph, discover the
            movement, artistry and timeless beauty of every RUPSHA drape.
          </p>

          <span>06 FILMS · ENDLESS ELEGANCE</span>
        </div>
      </div>

      <div className={styles.motionGallery}>
        {[0, 1].map((row) => (
          <div
            className={`${styles.motionRow} ${
              row === 0
                ? styles.motionRowForward
                : styles.motionRowReverse
            }`}
            data-motion-row
            key={row}
          >
            <div className={styles.motionTrack}>
              {[0, 1].map((copy) => (
                <div
                  className={styles.motionSet}
                  key={`${row}-set-${copy}`}
                  aria-hidden={copy === 1}
                >
                  {motionVideos.map((item, index) => (
                    <MotionCard
                      key={`${row}-${copy}-${item.video}`}
                      item={item}
                      index={index}
                      onOpen={setOpened}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.motionFoot}>
        <span>THE BEAUTY IS IN THE MOVEMENT</span>
        <span>RUPSHA · THE ART OF SILK</span>
      </div>

      {opened !== null &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.motionModal}
            onClick={closeVideo}
            role="presentation"
          >
            <div
              className={styles.motionModalContent}
              role="dialog"
              aria-modal="true"
              aria-label={motionVideos[opened].title}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.modalVideoFrame}>
                <video
                  ref={modalVideoRef}
                  src={motionVideos[opened].video}
                  autoPlay
                  muted
                  playsInline
                  preload="auto"
                />

                <div className={styles.modalVideoShade} />

                <span className={styles.modalFilmLabel}>
                  RUPSHA · THE SILK FILM
                </span>
              </div>

              <div className={styles.motionModalCaption}>
                <span>{motionVideos[opened].category}</span>
                <h3>{motionVideos[opened].title}</h3>
                <p>{motionVideos[opened].description}</p>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
