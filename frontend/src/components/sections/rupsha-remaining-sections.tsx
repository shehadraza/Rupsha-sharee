"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./rupsha-remaining-sections.module.css";

gsap.registerPlugin(ScrollTrigger);

const models = [
  {
    name: "The Bridal Muse",
    fabric: "Pure Kanjivaram Silk",
    price: 28500,
    image: "/images/try-the-look-transparent/the-bridal-muse.png",
    shade: "#8d2035",
  },
  {
    name: "Royal Banarasi",
    fabric: "Handwoven Banarasi",
    price: 22500,
    image: "/images/try-the-look-transparent/royal-banarasi.png",
    shade: "#a66b27",
  },
  {
    name: "Ivory Grace",
    fabric: "Soft Tissue Silk",
    price: 18500,
    image: "/images/try-the-look-transparent/the-ivory-grace.png",
    shade: "#d7c6a5",
  },
  {
    name: "Crimson Elegance",
    fabric: "Katan Silk",
    price: 24500,
    image: "/images/try-the-look-transparent/crimson-elegance.png",
    shade: "#762238",
  },
  {
    name: "Midnight Heritage",
    fabric: "Classic Silk",
    price: 21500,
    image: "/images/try-the-look-transparent/midnight-heritage.png",
    shade: "#28212b",
  },
  {
    name: "Golden Heirloom",
    fabric: "Banarasi Silk",
    price: 26500,
    image: "/images/try-the-look-transparent/golden-heirloom.png",
    shade: "#b58a3e",
  },
];

const silks = [
  {
    name: "Madhubani Silk",
    sub: "Art in every thread",
    image: models[4].image,
    color: "#6d2440",
  },
  {
    name: "Munsook Silk",
    sub: "A softer kind of luxury",
    image: models[1].image,
    color: "#276e83",
  },
  {
    name: "Sundari Silk",
    sub: "A celebration of colour",
    image: models[3].image,
    color: "#b84a27",
  },
  {
    name: "Magenta Silk",
    sub: "Made to be remembered",
    image: models[0].image,
    color: "#812653",
  },
  {
    name: "Palace Pink",
    sub: "Grace in every drape",
    image: models[2].image,
    color: "#a96b65",
  },
  {
    name: "Bengal Garden",
    sub: "Rooted in heritage",
    image: models[5].image,
    color: "#36704d",
  },
];

const editorial = [
  {
    title: "The Wedding Edit",
    note: "A promise woven in silk",
    image: models[0].image,
  },
  {
    title: "Royal Heritage",
    note: "Tradition, beautifully reimagined",
    image: models[1].image,
  },
  {
    title: "The Crimson Story",
    note: "For moments that stay",
    image: models[3].image,
  },
  {
    title: "Ivory Mornings",
    note: "Quiet elegance, always",
    image: models[2].image,
  },
  {
    title: "Midnight Muse",
    note: "A timeless statement",
    image: models[4].image,
  },
  {
    title: "Golden Hour",
    note: "Light captured in every fold",
    image: models[5].image,
  },
];

const railItems = [
  {
    name: "Lavender Banarasi",
    fabric: "Pure silk · Gold zari",
    price: 18500,
    image: "/images/rail-cutouts/01-lavender-hanger.png",
    back: "/images/rail-cutouts/01-lavender-back.png",
  },
  {
    name: "Rose Pink Kanjivaram",
    fabric: "Kanjivaram silk",
    price: 22000,
    image: "/images/rail-cutouts/01-rose-pink-kanjivaram.png",
  },
  {
    name: "Green & Orange",
    fabric: "Cotton silk",
    price: 19500,
    image: "/images/rail-cutouts/03-green-orange-hanger.png",
  },
  {
    name: "Red Gold Kanjivaram",
    fabric: "Traditional silk",
    price: 24500,
    image: "/images/rail-cutouts/04-red-gold-kanjeevaram.png",
  },
  {
    name: "Purple Kanjivaram",
    fabric: "Pure silk",
    price: 26500,
    image: "/images/rail-cutouts/05-purple-kanjivaram.png",
  },
  {
    name: "Golden Beige Tissue",
    fabric: "Tissue silk",
    price: 18900,
    image: "/images/rail-cutouts/06-golden-beige-tissue.png",
  },
];


function useReveal() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const section = ref.current;

    const ctx = gsap.context(() => {
      const revealItems = section.querySelectorAll("[data-reveal]");

      if (revealItems.length) {
        gsap.fromTo(
          revealItems,
          {
            y: 45,
            opacity: 0,
            filter: "blur(5px)",
          },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1,
            stagger: 0.13,
            ease: "power3.out",
            clearProps: "all",
            scrollTrigger: {
              trigger: section,
              start: "top 84%",
              once: true,
            },
          }
        );
      }

      const visualItems = section.querySelectorAll(
        ".silkBook, .editorialCard, .motionCard, .bridalArch, .railGarment"
      );

      if (visualItems.length) {
        gsap.fromTo(
          visualItems,
          {
            y: 35,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "all",
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              once: true,
            },
          }
        );
      }

      const images = section.querySelectorAll(
        ".editorialCard img, .motionCard img, .bridalArch img"
      );

      images.forEach((image) => {
        gsap.fromTo(
          image,
          { scale: 1.12 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: image,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          }
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return ref;
}


function SectionHeading({
  eyebrow,
  title,
  italic,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
}) {
  return (
    <header className={styles.sectionHeading} data-reveal>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h2>
        {title} {italic && <em>{italic}</em>}
      </h2>
    </header>
  );
}

/* TRY THE LOOK */

function TryTheLook() {
  const [selected, setSelected] = useState(0);
  const [added, setAdded] = useState(false);
  const current = models[selected];
  const ref = useReveal();

  return (
    <section className={styles.trySection} id="the-look" ref={ref}>
      <div className={styles.tryIntro} data-reveal>
        <div>
          <span className={styles.eyebrow}>YOUR STYLE, YOUR STORY</span>
          <h2>
            Try the <em>Look.</em>
          </h2>
          <p>Find the drape that feels like it was made for you.</p>
        </div>

        <span className={styles.sideNote}>
          THE RUPSHA FITTING ROOM · 01—06
        </span>
      </div>

      <div className={styles.tryLayout}>
        <div className={styles.modelPicker}>
          <span className={styles.verticalLabel}>THE COLLECTION</span>

          <div className={styles.modelThumbnails}>
            {models.map((item, index) => (
              <button
                key={item.name}
                className={`${styles.modelThumb} ${
                  selected === index ? styles.thumbActive : ""
                }`}
                onClick={() => {
                  setSelected(index);
                  setAdded(false);
                }}
                aria-label={`Choose ${item.name}`}
              >
                <img src={item.image} alt={item.name} />
                <span>{String(index + 1).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.modelStage}>
          <span className={styles.stageCaption}>
            RUPSHA / THE ART OF DRAPING
          </span>

          <div className={styles.stageHalo} />

          <img
            key={current.image}
            className={styles.heroModel}
            src={current.image}
            alt={current.name}
          />

          <span className={styles.stageIndex}>
            {String(selected + 1).padStart(2, "0")} <i>/ 06</i>
          </span>

          <button
            className={styles.stageArrow}
            onClick={() => {
              setSelected((selected + 1) % models.length);
              setAdded(false);
            }}
            aria-label="Next look"
          >
            →
          </button>
        </div>

        <aside className={styles.lookDetails}>
          <span className={styles.eyebrow}>THE SELECTED LOOK</span>
          <h3>{current.name}</h3>
          <p>{current.fabric}</p>

          <div className={styles.detailRule} />

          <span className={styles.detailLabel}>THE SAREE</span>
          <strong>BDT {current.price.toLocaleString("en-BD")}</strong>

          <div className={styles.swatchLine}>
            <span style={{ background: current.shade }} />
            <small>{current.name}</small>
          </div>

          <button
            className={styles.primaryButton}
            onClick={() => setAdded(true)}
          >
            {added ? "ADDED TO YOUR LOOK" : "ADD THIS LOOK"}
            <b>↗</b>
          </button>

          <span className={styles.detailFoot}>
            A silhouette. A story. A signature.
          </span>
        </aside>
      </div>
    </section>
  );
}

/* PICK A SILK */

function PickASilk() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const ref = useReveal();

  const move = (direction: number) => {
    const next = Math.max(
      0,
      Math.min(silks.length - 1, active + direction)
    );

    setActive(next);

    track.current?.children[next]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  return (
    <section className={styles.pickSection} id="pick-a-silk" ref={ref}>
      <div className={styles.pickHeader}>
        <SectionHeading
          eyebrow="A WORLD OF WEAVES"
          title="Pick a"
          italic="Silk."
        />

        <p data-reveal>
          Every weave has a character. Find the one that feels like yours.
        </p>
      </div>

      <div className={styles.bookViewport}>
        <div className={styles.bookTrack} ref={track}>
          {silks.map((silk, index) => (
            <button
              key={silk.name}
              className={`${styles.silkBook} ${
                active === index ? styles.bookActive : ""
              }`}
              onClick={() => setActive(index)}
            >
              <span className={styles.bookTop}>
                {String(index + 1).padStart(2, "0")} / RUPSHA
              </span>

              <img src={silk.image} alt={silk.name} />

              <span
                className={styles.bookTint}
                style={{ background: silk.color }}
              />

              <span className={styles.bookCopy}>
                <small>THE SILK JOURNAL</small>
                <strong>{silk.name}</strong>
                <i>{silk.sub}</i>
              </span>

              <span className={styles.bookSpine} />
            </button>
          ))}
        </div>
      </div>

      <div className={styles.pickControls}>
        <span>EXPLORE THE WEAVES</span>

        <div>
          <button onClick={() => move(-1)} aria-label="Previous silk">
            ←
          </button>

          <span>{String(active + 1).padStart(2, "0")} / 06</span>

          <button onClick={() => move(1)} aria-label="Next silk">
            →
          </button>
        </div>
      </div>
    </section>
  );
}

/* EVERY SILK ON THE RAIL */

function EverySilkOnRail() {
  const [active, setActive] = useState(0);
  const [view, setView] = useState<"front" | "back">("front");
  const [panel, setPanel] = useState(false);
  const [added, setAdded] = useState(false);

  const rail = useRef<HTMLDivElement>(null);
  const selected = railItems[active];

  const selectGarment = (index: number) => {
    setActive(index);
    setView("front");
    setPanel(true);
    setAdded(false);
  };

  return (
    <section className={styles.railSection} id="the-rail">
      <SectionHeading
        eyebrow="THE RUPSHA SHOWROOM"
        title="Every silk, on the"
        italic="rail."
      />

      <div
        className={`${styles.railExperience} ${
          panel ? styles.railPanelOpen : ""
        }`}
      >
        <div className={styles.railGallery}>
          <div className={styles.metalRail}>
            <i />
            <i />
          </div>

          <div className={styles.railTrack} ref={rail}>
            {railItems.map((item, index) => (
              <button
                key={item.name}
                onClick={() => selectGarment(index)}
                className={`${styles.railGarment} ${
                  active === index && panel ? styles.garmentActive : ""
                }`}
              >
                <img src={item.image} alt={item.name} />
                <span className={styles.railName}>{item.name}</span>
              </button>
            ))}
          </div>

          <div className={styles.railNav}>
            <span>SELECT A DRAPE</span>

            <button
              onClick={() =>
                rail.current?.scrollBy({
                  left: -300,
                  behavior: "smooth",
                })
              }
              aria-label="Previous sarees"
            >
              ←
            </button>

            <button
              onClick={() =>
                rail.current?.scrollBy({
                  left: 300,
                  behavior: "smooth",
                })
              }
              aria-label="Next sarees"
            >
              →
            </button>
          </div>
        </div>

        {panel && (
          <aside className={styles.railProduct} key={selected.name}>
            <button
              className={styles.panelClose}
              onClick={() => setPanel(false)}
              aria-label="Close details"
            >
              ×
            </button>

            <span className={styles.eyebrow}>
              RUPSHA EXCLUSIVE · 0{active + 1}
            </span>

            <img
              src={
                view === "back" && selected.back
                  ? selected.back
                  : selected.image
              }
              alt={selected.name}
            />

            <h3>{selected.name}</h3>
            <p>{selected.fabric}</p>

            <strong>
              BDT {selected.price.toLocaleString("en-BD")}
            </strong>

            <div className={styles.railViewButtons}>
              <button
                className={view === "front" ? styles.chosenView : ""}
                onClick={() => setView("front")}
              >
                FRONT VIEW
              </button>

              <button
                disabled={!selected.back}
                className={view === "back" ? styles.chosenView : ""}
                onClick={() => setView("back")}
              >
                BACK VIEW
              </button>
            </div>

            <button
              className={styles.primaryButton}
              onClick={() => setAdded(true)}
            >
              {added ? "ADDED TO SELECTION" : "ADD TO CART"}
              <b>↗</b>
            </button>

            <small className={styles.railPanelFoot}>
              WOVEN WITH HERITAGE. DRAPED FOR TODAY.
            </small>
          </aside>
        )}
      </div>

      {!panel && (
        <button
          className={styles.restorePanel}
          onClick={() => setPanel(true)}
        >
          VIEW SELECTED SILK ↗
        </button>
      )}
    </section>
  );
}

/* DRAPED IN DEVOTION */

function DevotionGallery() {
  return (
    <section className={styles.devotionSection} id="devotion">
      <div className={styles.editorialHeading}>
        <SectionHeading
          eyebrow="THE RUPSHA WOMAN"
          title="Draped in devotion."
          italic="Worn in light."
        />

        <p>
          Every woman. Every occasion. Every story woven into silk.
        </p>
      </div>

      <div className={styles.editorialViewport}>
        <div className={styles.editorialTrack}>
          {editorial.map((item, index) => (
            <article className={styles.editorialCard} key={item.title}>
              <img src={item.image} alt={item.title} />

              <div>
                <small>RUPSHA EDIT / 0{index + 1}</small>
                <h3>{item.title}</h3>
                <p>{item.note}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* FEEL THE DRAPE */

function FeelTheDrape() {
  return (
    <section className={styles.feelSection} id="feel-the-drape">
      <div className={styles.feelText}>
        <span className={styles.eyebrow}>BEYOND THE THREAD</span>

        <h2>
          Feel the <em>drape.</em>
        </h2>

        <p>
          See the movement. Feel the softness. Discover the craft
          behind every fold.
        </p>

        <a className={styles.outlineButton} href="#silk-in-motion">
          EXPLORE THE STORY <b>↗</b>
        </a>
      </div>

      <div className={styles.feelFrame}>
        <img
          src={models[0].image}
          alt="Rupsha silk drape editorial"
        />

        <span className={styles.feelCaption}>
          A STUDY IN SILK
        </span>
      </div>

      <div className={styles.feelSide}>
        <img src={models[2].image} alt="Ivory silk editorial" />
        <img src={models[4].image} alt="Midnight silk editorial" />
      </div>
    </section>
  );
}

/* SILK IN MOTION */


/* SILK IN MOTION */

const motionVideos = [
  {
    title: "The Art of Draping",
    category: "THE SIGNATURE EDIT",
    video: "/videos/silk-in-motion/rupsha-motion-01.mp4",
  },
  {
    title: "Silk in the Wind",
    category: "MOVEMENT & GRACE",
    video: "/videos/silk-in-motion/rupsha-motion-02.mp4",
  },
  {
    title: "A Royal Tradition",
    category: "HERITAGE COLLECTION",
    video: "/videos/silk-in-motion/rupsha-motion-03.mp4",
  },
  {
    title: "The Bridal Story",
    category: "THE BRIDAL EDIT",
    video: "/videos/silk-in-motion/rupsha-motion-04.mp4",
  },
  {
    title: "Golden Hour",
    category: "THE LIGHT EDIT",
    video: "/videos/silk-in-motion/rupsha-motion-05.mp4",
  },
  {
    title: "Elegance in Motion",
    category: "RUPSHA EXCLUSIVE",
    video: "/videos/silk-in-motion/rupsha-motion-06.mp4",
  },
];

function SilkInMotion() {
  const [opened, setOpened] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const modalVideo = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const cards = [...motionVideos, ...motionVideos];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-motion-heading]",
        { y: 55, opacity: 0, filter: "blur(8px)" },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        "[data-motion-row='one']",
        { x: 100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        "[data-motion-row='two']",
        { x: -100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 65%",
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (opened === null) return;

    const activeVideo = modalVideo.current;
    if (!activeVideo) return;

    activeVideo.currentTime = 0;
    activeVideo.play().catch(() => undefined);

    return () => {
      activeVideo.pause();
    };
  }, [opened]);

  useEffect(() => {
    if (opened === null) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpened(null);
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [opened]);

  const openVideo = (index: number) => {
    setPaused(false);
    setOpened(index % motionVideos.length);

    videoRefs.current.forEach((video) => video?.pause());
  };

  return (
    <section
      className={styles.motionSection}
      id="silk-in-motion"
      ref={sectionRef}
    >
      <div data-motion-heading>
        <SectionHeading
          eyebrow="A LIVING CANVAS"
          title="Silk, in"
          italic="motion."
        />
      </div>

      <div className={styles.motionIntro}>
        <p>
          A closer look at the movement, artistry and timeless beauty
          of every RUPSHA drape.
        </p>
        <span>12 MOVING STORIES · 06 FILMS</span>
      </div>

      <div className={styles.motionGallery}>
        {[0, 1].map((row) => (
          <div
            className={`${styles.motionRow} ${
              row === 0 ? styles.motionRowForward : styles.motionRowReverse
            }`}
            data-motion-row={row === 0 ? "one" : "two"}
            key={row}
          >
            <div className={styles.motionTrack}>
              {cards.map((item, index) => {
                if (Math.floor(index / 6) !== row) return null;

                const videoIndex = index % 6;

                return (
                  <button
                    type="button"
                    className={styles.motionCard}
                    key={`${row}-${item.video}`}
                    onClick={() => openVideo(videoIndex)}
                    aria-label={`Play ${item.title}`}
                  >
                    <video
                      ref={(element) => {
                        videoRefs.current[index] = element;
                      }}
                      src={item.video}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                    />

                    <span className={styles.motionCardShade} />

                    <span className={styles.motionCardNumber}>
                      {String(videoIndex + 1).padStart(2, "0")} / RUPSHA
                    </span>

                    <span className={styles.motionPlay}>
                      <span>↗</span>
                    </span>

                    <span className={styles.motionCardCopy}>
                      <small>{item.category}</small>
                      <strong>{item.title}</strong>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.motionFoot}>
        <span>THE BEAUTY IS IN THE MOVEMENT</span>
        <span>SELECT A FILM TO EXPLORE ↗</span>
      </div>

      {opened !== null && (
        <div
          className={styles.motionModal}
          onClick={() => setOpened(null)}
          role="presentation"
        >
          <div
            className={styles.motionModalContent}
            role="dialog"
            aria-modal="true"
            aria-label={motionVideos[opened].title}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className={styles.motionModalClose}
              onClick={() => setOpened(null)}
              aria-label="Close video"
            >
              ×
            </button>

            <video
              ref={modalVideo}
              src={motionVideos[opened].video}
              controls
              playsInline
              autoPlay
            />

            <div className={styles.motionModalCaption}>
              <span>{motionVideos[opened].category}</span>
              <strong>{motionVideos[opened].title}</strong>
            </div>

            <button
              className={styles.motionPause}
              onClick={() => {
                const video = modalVideo.current;
                if (!video) return;

                if (video.paused) {
                  video.play();
                  setPaused(false);
                } else {
                  video.pause();
                  setPaused(true);
                }
              }}
            >
              {paused ? "PLAY VIDEO" : "PAUSE VIDEO"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}


/* BRIDAL COLLECTION */

function BridalCollection() {
  return (
    <section className={styles.bridalSection} id="bridal">
      <SectionHeading
        eyebrow="FOR THE DAY THAT LASTS FOREVER"
        title="The Bridal"
        italic="Collection."
      />

      <div className={styles.bridalGallery}>
        {models.slice(0, 5).map((item, index) => (
          <article className={styles.bridalArch} key={item.name}>
            <div>
              <img src={item.image} alt={item.name} />
            </div>

            <span>0{index + 1}</span>
            <strong>{item.name}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}

/* THREE SILKS, ONE WEAVE */

function ThreeSilks() {
  const [chosen, setChosen] = useState(0);

  const choices = [
    {
      name: "Banarasi",
      detail: "A weave of celebration",
      price: 28500,
      color: "#8e263a",
    },
    {
      name: "Kanjivaram",
      detail: "A legacy in every border",
      price: 32000,
      color: "#d0a64e",
    },
    {
      name: "Tissue Silk",
      detail: "Light that lives in silk",
      price: 24800,
      color: "#a8a0a0",
    },
    {
      name: "Chanderi",
      detail: "Airy, graceful, timeless",
      price: 19500,
      color: "#8a5369",
    },
    {
      name: "Jamdani",
      detail: "The poetry of Bengal",
      price: 22500,
      color: "#426a5b",
    },
  ];

  const current = choices[chosen];

  return (
    <section className={styles.weaveSection} id="three-silks">
      <SectionHeading
        eyebrow="THE ART OF THE WEAVE"
        title="Three silks, one"
        italic="weave."
      />

      <div className={styles.threadArtwork} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className={styles.weaveSelector}>
        <div className={styles.weaveCopy}>
          <span className={styles.eyebrow}>CHOOSE YOUR SILK</span>
          <h3>{current.name}</h3>
          <p>{current.detail}</p>
          <strong>
            BDT {current.price.toLocaleString("en-BD")}
          </strong>
        </div>

        <div className={styles.weaveChoices}>
          {choices.map((item, index) => (
            <button
              key={item.name}
              onClick={() => setChosen(index)}
              className={
                chosen === index ? styles.weaveChosen : ""
              }
            >
              <span style={{ background: item.color }} />
              <small>{item.name}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* FOOTER */

/* PREMIUM OFFER TICKER */

function OfferTicker() {
  const messages = [
    "DISCOVER THE NEW SILK EDIT",
    "TIMELESS WEAVES. MODERN STORIES.",
    "EXPLORE THE RUPSHA BRIDAL COLLECTION",
    "FIND THE SILK THAT FEELS LIKE YOU",
    "WOVEN WITH HERITAGE · MADE TO BE TREASURED",
  ];

  return (
    <div className={styles.offerTicker} aria-label="Rupsha collection highlights">
      <div className={styles.offerTrack}>
        {[0, 1].map((copy) => (
          <div
            className={styles.offerGroup}
            key={copy}
            aria-hidden={copy === 1}
          >
            {messages.map((message) => (
              <span className={styles.offerItem} key={message}>
                <i>✦</i>
                {message}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* MOVING FOOTER BRAND */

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


function RupshaFooter() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const footer = footerRef.current;

    if (!footer) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".footerReveal",
        {
          y: 35,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.14,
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
        {
          opacity: 0,
          scale: 0.94,
          y: 30,
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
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
        {
          scaleX: 0,
          transformOrigin: "left center",
        },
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
      <div className="footerWatermark" aria-hidden="true">
        RUPSHA
      </div>

      <div className="footerThread" aria-hidden="true" />

      <div className={styles.footerTop}>
        <span className={`${styles.footerBrand} footerReveal`}>
          RUPSHA
        </span>

        <p className="footerReveal">
          Woven with heritage.
          <br />
          Draped for today.
        </p>

        <a className="footerReveal" href="#top">
          BACK TO TOP ↑
        </a>
      </div>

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

      <div className={`${styles.footerBottom} footerReveal`}>
        <span>© RUPSHA 2026. ALL RIGHTS RESERVED.

        </span>
        <span>DESIGNED AND DEVELOPED BY SHEHAD RAZA.</span>
        <span>CRAFTED WITH CARE · BANGLADESH</span>
      </div>
    </footer>
  );
}


/* ALL REMAINING SECTIONS */


export default function RupshaRemainingSections() {
  return (
    <>
      <TryTheLook />
      <PickASilk />
      <EverySilkOnRail />
      <DevotionGallery />
      <FeelTheDrape />
      <SilkInMotion />
      <BridalCollection />
      <ThreeSilks />

      <OfferTicker />

      <RupshaFooter />

      <FooterMarquee />
    </>
  );
}
