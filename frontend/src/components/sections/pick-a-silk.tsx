
"use client";

import { useEffect, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  LockKeyhole,
  Plus,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import styles from "./pick-a-silk.module.css";

interface ProductVariant {
  name: string;
  color: string;
  sku: string;
  stock: number;
}

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  isActive: boolean;
  images: string[];
  variants: ProductVariant[];
}

interface ProductsResponse {
  success: boolean;
  products: Product[];
}

interface SilkItem {
  slug: string;
  name: string;
  image: string;
  tone: string;
}

interface Notice {
  type: "success" | "login" | "error";
  message: string;
}

const SILKS: SilkItem[] = [
  { slug: "the-bridal-muse", name: "The Bridal Muse", image: "01-bridal-muse.png", tone: "#722638" },
  { slug: "royal-banarasi", name: "Royal Banarasi", image: "02-royal-banarasi.png", tone: "#50202d" },
  { slug: "the-ivory-grace", name: "The Ivory Grace", image: "03-ivory-grace.png", tone: "#77634d" },
  { slug: "crimson-elegance", name: "Crimson Elegance", image: "04-crimson-elegance.png", tone: "#762c35" },
  { slug: "midnight-heritage", name: "Midnight Heritage", image: "05-midnight-heritage.png", tone: "#30242d" },
  { slug: "golden-heirloom", name: "Golden Heirloom", image: "06-golden-heirloom.png", tone: "#70522e" },
  { slug: "emerald-temple", name: "Emerald Temple", image: "07-emerald-temple.png", tone: "#244b3d" },
  { slug: "magenta-zari", name: "Magenta Zari", image: "08-magenta-zari.png", tone: "#682342" },
  { slug: "peacock-blue", name: "Peacock Blue", image: "09-peacock-blue.png", tone: "#263d51" },
  { slug: "champagne-gold", name: "Champagne Gold", image: "10-champagne-gold.png", tone: "#705c3c" },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function PickASilk() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      try {
        const response = await apiRequest<ProductsResponse>(
         "/api/products?limit=50"
        );

        if (mounted) {
          setProducts(
            response.products.filter((product) => product.isActive)
          );
        }
      } catch {
        if (mounted) {
          setNotice({
            type: "error",
            message: "Products could not be loaded. Please try again.",
          });
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  async function addToCart(product: Product) {
    setNotice(null);

    const token = window.localStorage.getItem("rupsha_token");

    if (!token) {
      setNotice({
        type: "login",
        message: "Please log in to add items to your cart.",
      });
      return;
    }

    const selectedVariant = product.variants?.[0];
    const availableStock = selectedVariant
      ? selectedVariant.stock
      : product.stock;

    if (availableStock <= 0) {
      setNotice({
        type: "error",
        message: "This saree is currently out of stock.",
      });
      return;
    }

    setAddingId(product._id);

    try {
      await apiRequest("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({
          productId: product._id,
          quantity: 1,
          variantSku: selectedVariant?.sku ?? "",
        }),
      });

      setNotice({
        type: "success",
        message: `${product.name} has been added to your bag.`,
      });

      window.dispatchEvent(new Event("rupsha:cart-updated"));
    } catch (error) {
      const message =
        error instanceof Error ? error.message.toLowerCase() : "";

      if (
        message.includes("unauthorized") ||
        message.includes("authentication") ||
        message.includes("token")
      ) {
        setNotice({
          type: "login",
          message: "Please log in to add items to your cart.",
        });
      } else {
        setNotice({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Unable to add this saree to your cart.",
        });
      }
    } finally {
      setAddingId(null);
    }
  }

  function handleCardMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;

    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    card.style.setProperty("--rotate-x", `${-y * 12}deg`);
    card.style.setProperty("--rotate-y", `${x * 14}deg`);
  }

  function resetCard(card: HTMLElement) {
    card.style.setProperty("--rotate-x", "0deg");
    card.style.setProperty("--rotate-y", "0deg");
  }

  return (
    <section className={styles.section} id="pick-a-silk">
      <div className={styles.ambientGlow} />

      <div className={styles.container}>
        <motion.div
          className={styles.heading}
          initial={{ opacity: 0, y: 35 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className={styles.headingLeft}>
            <div className={styles.eyebrow}>
              <span />
              THE RUPSHA COLLECTION
              <span />
            </div>

            <h2>
              Pick a <em>Silk.</em>
            </h2>

            <p>
              Every drape tells a story. Find the silk that feels like yours.
            </p>
          </div>

          <div className={styles.headingNote}>
            <Sparkles size={15} strokeWidth={1.5} />
            <span>Curated for timeless elegance</span>
          </div>
        </motion.div>

        {notice && (
          <motion.div
            className={`${styles.notice} ${
              notice.type === "success"
                ? styles.successNotice
                : notice.type === "login"
                  ? styles.loginNotice
                  : styles.errorNotice
            }`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
          >
            <span>{notice.message}</span>

            {notice.type === "login" && (
              <Link href="/login" className={styles.loginLink}>
                Log in <ArrowRight size={14} />
              </Link>
            )}
          </motion.div>
        )}

        <div className={styles.collectionBar}>
          <span>THE SILK EDIT</span>
          <span className={styles.collectionLine} />
          <span>01 — 10</span>
        </div>

        <div className={styles.cardsTrack}>
          <div className={styles.cards}>
            {SILKS.map((silk, index) => {
              const product = products.find(
                (item) => item.slug === silk.slug
              );

              const selectedVariant = product?.variants?.[0];
              const availableStock = selectedVariant
                ? selectedVariant.stock
                : product?.stock ?? 0;

              const inStock = Boolean(product && availableStock > 0);
              const isAdding = addingId === product?._id;
              const isActive = activeCard === silk.slug;

              return (
                <motion.div
                  key={silk.slug}
                  className={styles.cardReveal}
                  initial={{
                    opacity: 0,
                    y: 55,
                    rotateZ: index % 2 === 0 ? -5 : 5,
                  }}
                  whileInView={{ opacity: 1, y: 0, rotateZ: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: 0.75,
                    delay: (index % 5) * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <article
                    className={`${styles.card} ${
                      isActive ? styles.activeCard : ""
                    }`}
                    style={
                      {
                        "--silk-tone": silk.tone,
                        "--card-index": index,
                      } as CSSProperties
                    }
                    data-active={isActive}
                    onClick={() =>
                      setActiveCard((current) =>
                        current === silk.slug ? null : silk.slug
                      )
                    }
                    onPointerMove={handleCardMove}
                    onPointerLeave={(event) =>
                      resetCard(event.currentTarget)
                    }
                  >
                    <div className={styles.cardShine} />
                    <div className={styles.cardTexture} />

                    <div className={styles.cardTop}>
                      <span className={styles.cardNumber}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className={styles.cardCategory}>
                        RUPSHA · SILK
                      </span>
                    </div>

                    <div className={styles.cardTitle}>
                      <h3>{product?.name ?? silk.name}</h3>
                      <span className={styles.titleLine} />
                    </div>

                    <div className={styles.sareeImageWrap}>
                      <div className={styles.imageAura} />
                      <img
                        src={`/images/pick-a-silk-transparent/${silk.image}`}
                        alt={silk.name}
                        className={styles.sareeImage}
                        draggable={false}
                      />
                    </div>

                    <div className={styles.cardBottom}>
                      <div className={styles.priceArea}>
                        {loading ? (
                          <span className={styles.priceLoading}>
                            Loading...
                          </span>
                        ) : product ? (
                          <>
                            <span className={styles.priceLabel}>
                              EXCLUSIVE PRICE
                            </span>
                            <strong>{formatPrice(product.price)}</strong>
                          </>
                        ) : (
                          <>
                            <span className={styles.priceLabel}>
                              RUPSHA COLLECTION
                            </span>
                            <strong className={styles.comingSoon}>
                              Discover Silk
                            </strong>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        className={`${styles.addButton} ${
                          !product || !inStock ? styles.disabledButton : ""
                        }`}
                        disabled={
                          !product || !inStock || loading || isAdding
                        }
                        aria-label={
                          product
                            ? `Add ${silk.name} to cart`
                            : `${silk.name} is not available for purchase yet`
                        }
                        onClick={(event) => {
                          event.stopPropagation();

                          if (product) {
                            void addToCart(product);
                          }
                        }}
                      >
                        {isAdding ? (
                          <span className={styles.buttonLoader} />
                        ) : product && inStock ? (
                          <Plus size={19} strokeWidth={1.8} />
                        ) : product ? (
                          <LockKeyhole size={15} />
                        ) : (
                          <Sparkles size={15} />
                        )}
                      </button>
                    </div>

                    {product && availableStock <= 0 && (
                      <span className={styles.stockLabel}>
                        OUT OF STOCK
                      </span>
                    )}

                    {product && availableStock > 0 && (
                      <span className={styles.availableMark}>
                        <Check size={10} />
                        AVAILABLE
                      </span>
                    )}
                  </article>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className={styles.bottomNote}>
          <span className={styles.bottomOrnament}>✦</span>
          <p>Elegance is woven into every thread.</p>
          <span className={styles.bottomOrnament}>✦</span>
        </div>
      </div>
    </section>
  );
}
