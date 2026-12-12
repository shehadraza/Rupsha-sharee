
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import styles from "./try-the-look.module.css";

type LookItem = {
  name: string;
  category: string;
  price: number;
};

type Look = {
  name: string;
  subtitle: string;
  image: string;
  slug: string;
  items: LookItem[];
};

type StoreProduct = {
  _id: string;
  sku?: string;
  slug: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  variants?: {
    sku: string;
    stock: number;
  }[];
};

type ProductsResponse = {
  success: boolean;
  products: StoreProduct[];
};

type CartResponse = {
  success?: boolean;
  message?: string;
};

const looks: Look[] = [
  {
    name: "The Bridal Muse",
    subtitle: "A celebration of timeless elegance",
    image: "/images/try-the-look-transparent/the-bridal-muse.png",
    slug: "the-bridal-muse",
    items: [
      { name: "The Bridal Muse", category: "THE SAREE", price: 18900 },
    ],
  },
  {
    name: "Royal Banarasi",
    subtitle: "The art of weaving royalty",
    image: "/images/try-the-look-transparent/royal-banarasi.png",
    slug: "royal-banarasi",
    items: [
      { name: "Royal Banarasi", category: "THE SAREE", price: 16500 },
    ],
  },
  {
    name: "The Ivory Grace",
    subtitle: "Quiet luxury, beautifully draped",
    image: "/images/try-the-look-transparent/the-ivory-grace.png",
    slug: "the-ivory-grace",
    items: [
      { name: "The Ivory Grace", category: "THE SAREE", price: 12500 },
    ],
  },
  {
    name: "Crimson Elegance",
    subtitle: "An expression of bold femininity",
    image: "/images/try-the-look-transparent/crimson-elegance.png",
    slug: "crimson-elegance",
    items: [
      { name: "Crimson Elegance", category: "THE SAREE", price: 14900 },
    ],
  },
  {
    name: "Midnight Heritage",
    subtitle: "Tradition with a modern attitude",
    image: "/images/try-the-look-transparent/midnight-heritage.png",
    slug: "midnight-heritage",
    items: [
      { name: "Midnight Heritage", category: "THE SAREE", price: 13900 },
    ],
  },
  {
    name: "Golden Heirloom",
    subtitle: "A golden story woven to last",
    image: "/images/try-the-look-transparent/golden-heirloom.png",
    slug: "golden-heirloom",
    items: [
      { name: "Golden Heirloom", category: "THE SAREE", price: 17500 },
    ],
  },
];

const formatPrice = (price: number) =>
  `৳${price.toLocaleString("en-BD")}`;

export default function TryTheLook() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const [isPaused, setIsPaused] = useState(false);

  const [productsLoading, setProductsLoading] = useState(true);
  const [productLoadError, setProductLoadError] = useState("");
  const [productCatalog, setProductCatalog] = useState<
    Record<string, StoreProduct>
  >({});

  const activeLook = looks[activeIndex];
  const activeProduct = productCatalog[activeLook.slug];

  const displayedPrice =
    typeof activeProduct?.price === "number"
      ? activeProduct.price
      : activeLook.items[0].price;

  const previousIndex =
    (activeIndex - 1 + looks.length) % looks.length;

  const nextIndex = (activeIndex + 1) % looks.length;

  useEffect(() => {
    let mounted = true;

    const loadProducts = async () => {
      setProductsLoading(true);
      setProductLoadError("");

      try {
        const response = await apiRequest<ProductsResponse>(
          "/products?limit=50"
        );

        if (
          !response.success ||
          !Array.isArray(response.products)
        ) {
          throw new Error("Invalid product response from server.");
        }

        const productMap: Record<string, StoreProduct> = {};

        for (const product of response.products) {
          if (product.slug && product.isActive) {
            productMap[product.slug] = product;
          }
        }

        if (!mounted) return;

        setProductCatalog(productMap);

        const missingProducts = looks.filter(
          (look) => !productMap[look.slug]
        );

        if (missingProducts.length > 0) {
          setProductLoadError(
            `Some products are unavailable: ${missingProducts
              .map((look) => look.name)
              .join(", ")}.`
          );
        }
      } catch (err) {
        if (mounted) {
          setProductCatalog({});
          setProductLoadError(
            err instanceof Error
              ? err.message
              : "Unable to load products. Please try again."
          );
        }
      } finally {
        if (mounted) {
          setProductsLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (isPaused || productsLoading) return;

    const autoplay = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % looks.length);
      setAdded(false);
      setError("");
    }, 6500);

    return () => window.clearInterval(autoplay);
  }, [isPaused, productsLoading]);

  const changeLook = (direction: number) => {
    setActiveIndex(
      (current) =>
        (current + direction + looks.length) % looks.length
    );
    setAdded(false);
    setError("");
  };

  const selectLook = (index: number) => {
    setActiveIndex(index);
    setAdded(false);
    setError("");
  };

  const addFullLook = async () => {
    if (productsLoading || adding) return;

    setAdding(true);
    setError("");
    setAdded(false);

    try {
      if (!activeProduct?._id) {
        throw new Error(
          "This saree is currently unavailable. Please try another look."
        );
      }

      if (!activeProduct.isActive || activeProduct.stock < 1) {
        throw new Error(
          "This saree is currently out of stock."
        );
      }

      const variantSku =
        activeProduct.variants?.[0]?.sku ||
        activeProduct.sku;

      if (!variantSku) {
        throw new Error(
          "Product variant information is unavailable."
        );
      }

      await apiRequest<CartResponse>("/cart/items", {
        method: "POST",
        body: JSON.stringify({
          productId: activeProduct._id,
          variantSku,
          quantity: 1,
        }),
      });

      setAdded(true);

      window.dispatchEvent(
        new CustomEvent("rupsha:cart-updated")
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message.toLowerCase() : "";

      if (
        message.includes("unauthorized") ||
        message.includes("authentication") ||
        message.includes("token") ||
        message.includes("login") ||
        message.includes("logged in") ||
        message.includes("401")
      ) {
        setError("Please log in to add items to your cart.");
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to add this saree to your cart."
        );
      }
    } finally {
      setAdding(false);
    }
  };

  return (
    <section className={styles.section} id="try-the-look">
      <div className={styles.container}>
        <motion.div
          className={styles.heading}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.eyebrow}>
            <span />
            STYLED HEAD TO TOE
          </div>

          <div className={styles.headingBottom}>
            <div>
              <h2>
                Try the <em>Look.</em>
              </h2>
              <p>
                Discover the art of dressing beautifully.
                Every detail, thoughtfully composed.
              </p>
            </div>

            <div className={styles.counter}>
              <span>0{activeIndex + 1}</span>
              <i />
              0{looks.length}
            </div>
          </div>
        </motion.div>

        <div
          className={styles.experience}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
        >
          <div className={styles.stage}>
            <div className={styles.stageGlow} />
            <div className={styles.stageRing} />

            <button
              type="button"
              className={`${styles.arrow} ${styles.leftArrow}`}
              onClick={() => changeLook(-1)}
              aria-label="Previous look"
            >
              <ArrowLeft size={19} />
            </button>

            <motion.div
              className={styles.sidePreview}
              animate={{ opacity: 0.55, scale: 1 }}
              whileHover={{ opacity: 0.9, scale: 1.06 }}
              transition={{ duration: 0.45 }}
            >
              <button
                type="button"
                onClick={() => selectLook(previousIndex)}
                aria-label="View previous look"
              >
                <img
                  src={looks[previousIndex].image}
                  alt={looks[previousIndex].name}
                />
              </button>
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeLook.image}
                className={styles.mainLook}
                initial={{
                  opacity: 0,
                  x: 55,
                  scale: 0.94,
                  filter: "blur(8px)",
                }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                exit={{
                  opacity: 0,
                  x: -45,
                  scale: 0.96,
                  filter: "blur(6px)",
                }}
                transition={{
                  duration: 0.75,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <motion.div
                  className={styles.imageAura}
                  animate={{
                    scale: [0.94, 1.06, 0.94],
                    opacity: [0.55, 0.9, 0.55],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                <motion.img
                  src={activeLook.image}
                  alt={activeLook.name}
                  className={styles.modelImage}
                  animate={{ y: [0, -7, 0] }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />

                <div className={styles.imageLabel}>
                  <span>RUPSHA EDIT</span>
                  <Sparkles size={14} />
                </div>
              </motion.div>
            </AnimatePresence>

            <motion.div
              className={`${styles.sidePreview} ${styles.rightPreview}`}
              animate={{ opacity: 0.55, scale: 1 }}
              whileHover={{ opacity: 0.9, scale: 1.06 }}
              transition={{ duration: 0.45 }}
            >
              <button
                type="button"
                onClick={() => selectLook(nextIndex)}
                aria-label="View next look"
              >
                <img
                  src={looks[nextIndex].image}
                  alt={looks[nextIndex].name}
                />
              </button>
            </motion.div>

            <button
              type="button"
              className={`${styles.arrow} ${styles.rightArrow}`}
              onClick={() => changeLook(1)}
              aria-label="Next look"
            >
              <ArrowRight size={19} />
            </button>

            <div className={styles.stageBottom}>
              <span>01</span>

              <div className={styles.dots}>
                {looks.map((look, index) => (
                  <button
                    key={look.name}
                    type="button"
                    className={
                      index === activeIndex ? styles.activeDot : ""
                    }
                    onClick={() => selectLook(index)}
                    aria-label={`View ${look.name}`}
                  />
                ))}
              </div>

              <span>06</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.aside
              className={styles.panel}
              key={activeLook.name}
              initial={{
                opacity: 0,
                x: 35,
                filter: "blur(5px)",
              }}
              animate={{
                opacity: 1,
                x: 0,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                x: -20,
                filter: "blur(4px)",
              }}
              transition={{
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className={styles.panelTop}>
                <span>THE COMPLETE EDIT</span>
                <Sparkles size={16} />
              </div>

              <h3>{activeLook.name}</h3>
              <p className={styles.subtitle}>
                {activeLook.subtitle}
              </p>

              <div className={styles.productHeading}>
                <span>IN THIS LOOK</span>
                <span>01 PIECE</span>
              </div>

              <div className={styles.items}>
                {activeLook.items.map((item, index) => (
                  <motion.div
                    key={`${activeLook.name}-${item.name}`}
                    className={styles.item}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: index * 0.12,
                      duration: 0.55,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <div className={styles.itemNumber}>01</div>

                    <div className={styles.itemInfo}>
                      <span>{item.category}</span>
                      <h4>{item.name}</h4>
                    </div>

                    <strong>{formatPrice(displayedPrice)}</strong>
                  </motion.div>
                ))}
              </div>

              <div className={styles.savings}>
                <span>CURATED BY RUPSHA</span>
                <span>AUTHENTIC COLLECTION</span>
              </div>

              <div className={styles.total}>
                <div>
                  <span>LOOK TOTAL</span>
                  <strong>{formatPrice(displayedPrice)}</strong>
                </div>

                <button
                  type="button"
                  onClick={addFullLook}
                  disabled={
                    adding ||
                    productsLoading ||
                    !activeProduct ||
                    activeProduct.stock < 1
                  }
                >
                  {added ? (
                    <>
                      Added <Check size={17} />
                    </>
                  ) : adding ? (
                    <>
                      Adding...
                      <ShoppingBag size={17} />
                    </>
                  ) : productsLoading ? (
                    <>
                      Loading...
                      <ShoppingBag size={17} />
                    </>
                  ) : !activeProduct ? (
                    <>
                      Unavailable
                      <ShoppingBag size={17} />
                    </>
                  ) : activeProduct.stock < 1 ? (
                    <>
                      Out of stock
                      <ShoppingBag size={17} />
                    </>
                  ) : (
                    <>
                      Add full look
                      <ShoppingBag size={17} />
                    </>
                  )}
                </button>
              </div>

              {productLoadError && (
                <p className={styles.errorMessage} role="alert">
                  {productLoadError}
                </p>
              )}

              {error && (
                <p className={styles.errorMessage} role="alert">
                  {error}
                </p>
              )}

              {added && (
                <motion.p
                  className={styles.successMessage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  This saree has been added to your cart.
                </motion.p>
              )}

              <div className={styles.panelFooter}>
                <span>CRAFTED WITH HERITAGE</span>
                <ArrowUpRight size={14} />
              </div>
            </motion.aside>
          </AnimatePresence>
        </div>

        <div className={styles.bottomNote}>
          <span>01 — 06</span>
          <span>THE ART OF THE COMPLETE LOOK</span>
          <span>RUPSHA</span>
        </div>
      </div>
    </section>
  );
}
