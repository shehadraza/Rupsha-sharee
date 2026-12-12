
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { apiRequest } from "@/lib/api";
import styles from "./bridal-collection.module.css";

type ApiProduct = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  images?: string[];
  category?: string | { name?: string };
  variants?: {
    name?: string;
    sku: string;
  }[];
  stock?: number;
};

type BridalProduct = {
  id: number;
  mongoId: string;
  name: string;
  category: string;
  image: string;
  description: string;
  price: number;
  variantSku: string;
};

type ProductsResponse = {
  success: boolean;
  products: ApiProduct[];
};

type CartResponse = {
  success: boolean;
  cart: {
    totalItems: number;
  };
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0
  }).format(price);

export default function BridalCollection() {
  const [products, setProducts] = useState<BridalProduct[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadCartCount = useCallback(async () => {
    if (typeof window === "undefined") return;

    const token = window.localStorage.getItem("rupsha_token");

    if (!token) {
      setCartCount(0);
      return;
    }

    try {
      const response = await apiRequest<CartResponse>("/api/cart");

      setCartCount(response.cart?.totalItems ?? 0);
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest<ProductsResponse>(
          "/api/products?category=bridal-collection&limit=10"
        );

        if (!response.success || !Array.isArray(response.products)) {
          throw new Error("Could not load Bridal Collection.");
        }

        const mappedProducts = response.products
          .filter((product) => product._id && product.variants?.[0]?.sku)
          .map((product) => {
            const category =
              typeof product.category === "object"
                ? product.category?.name
                : product.category;

            return {
              id: 0,
              mongoId: product._id,
              name: product.name,
              category: category || "Luxury Bridal Saree",
              image:
                product.images?.[0] ||
                "/images/bridal-collection/bridal-01.jpg",
              description:
                product.shortDescription ||
                product.description ||
                "A celebration of timeless bridal elegance.",
              price: product.price,
              variantSku: product.variants?.[0]?.sku || ""
            };
          })
          .sort((a, b) =>
            a.variantSku.localeCompare(b.variantSku, undefined, {
              numeric: true
            })
          )
          .map((product, index) => ({
            ...product,
            id: index + 1
          }));

        if (mounted) {
          setProducts(mappedProducts);
          setActiveIndex(0);
        }
      } catch (loadError) {
        if (mounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load Bridal Collection."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void loadProducts();
    void loadCartCount();

    return () => {
      mounted = false;
    };
  }, [loadCartCount]);

  const activeProduct = products[activeIndex];

  // Automatically move to the next bridal product.
  useEffect(() => {
    if (loading || error || products.length <= 1) return;

    const autoSlide = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % products.length);
    }, 4000);

    return () => window.clearInterval(autoSlide);
  }, [loading, error, products.length]);

  const visibleProducts = useMemo(() => {
    return products.map((product, index) => {
      let offset = index - activeIndex;

      if (offset > products.length / 2) {
        offset -= products.length;
      }

      if (offset < -products.length / 2) {
        offset += products.length;
      }

      return { product, offset };
    });
  }, [activeIndex, products]);

  const goTo = (direction: number) => {
    if (!products.length) return;

    setActiveIndex((current) => {
      return (current + direction + products.length) % products.length;
    });

    setMessage("");
  };

  const addToCart = async (product: BridalProduct) => {
    const token = window.localStorage.getItem("rupsha_token");

    if (!token) {
      setMessage("Please sign in to add this saree to your bag.");
      return;
    }

    try {
      setAddingId(product.mongoId);
      setMessage("");

      await apiRequest("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({
          productId: product.mongoId,
          quantity: 1,
          variantSku: product.variantSku
        })
      });

      await loadCartCount();

      setMessage(`${product.name} has been added to your bag.`);
    } catch (addError) {
      setMessage(
        addError instanceof Error
          ? addError.message
          : "Unable to add this product to your bag."
      );
    } finally {
      setAddingId(null);
    }
  };

  const toggleWishlist = (productId: number) => {
    setWishlist((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  return (
    <section className={styles.bridalSection} id="bridal-collection">
      <div className={styles.ambientGlow} aria-hidden="true" />

      <div className={styles.sectionInner}>
        <motion.div
          className={styles.heading}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className={styles.eyebrow}>
            <span className={styles.eyebrowLine} />
            For the muhurtham and every vow after
            <span className={styles.eyebrowLine} />
          </span>

          <h2>
            The Bridal <em>Collection</em>
          </h2>

          <p>
            A celebration of timeless beauty, crafted for the beginning
            of forever.
          </p>
        </motion.div>

        {loading && (
          <p style={{ textAlign: "center", padding: "60px 0", color: "#dfc49a" }}>
            Discovering the bridal collection...
          </p>
        )}

        {!loading && error && (
          <p
            role="alert"
            style={{ textAlign: "center", padding: "50px 10px", color: "#f3b4b8" }}
          >
            {error}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <p style={{ textAlign: "center", padding: "50px 10px", color: "#dfc49a" }}>
            No bridal products are currently available.
          </p>
        )}

        {!loading && !error && activeProduct && (
          <>
            <div className={styles.carouselArea}>
              <div className={styles.carouselStage}>
                <div className={styles.archFrame} aria-hidden="true">
                  <div className={styles.archInner} />
                </div>

                <div className={styles.carouselLighting} aria-hidden="true" />

                {visibleProducts.map(({ product, offset }) => {
                  const isActive = offset === 0;
                  const isVisible = Math.abs(offset) <= 2;

                  return (
                    <motion.button
                      key={product.mongoId}
                      type="button"
                      className={`${styles.productCard} ${
                        isActive ? styles.activeCard : ""
                      }`}
                      onClick={() => {
                        setActiveIndex(product.id - 1);
                        setMessage("");
                      }}
                      aria-label={`View ${product.name}`}
                      aria-pressed={isActive}
                      initial={false}
                      animate={{
                        x: offset * 176,
                        scale:
                          offset === 0
                            ? 1
                            : Math.abs(offset) === 1
                              ? 0.78
                              : 0.6,
                        rotateY: offset * -17,
                        rotateZ: offset * -2.5,
                        opacity: isVisible
                          ? Math.abs(offset) === 2
                            ? 0.42
                            : Math.abs(offset) === 1
                              ? 0.76
                              : 1
                          : 0,
                        zIndex: 10 - Math.abs(offset)
                      }}
                      transition={{
                        duration: 0.72,
                        ease: [0.22, 1, 0.36, 1]
                      }}
                      style={{
                        pointerEvents: isVisible ? "auto" : "none"
                      }}
                    >
                      <div className={styles.imageWrap}>
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          priority={isActive}
                          sizes="(max-width: 640px) 68vw, 260px"
                          className={styles.productImage}
                        />

                        <div className={styles.imageShade} />

                        <span className={styles.cardNumber}>
                          {String(product.id).padStart(2, "0")}
                        </span>

                        {isActive && (
                          <span className={styles.cardLabel}>
                            RUPSHA BRIDAL
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className={styles.carouselHint}>
                <span />
                Explore the collection
                <span />
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeProduct.mongoId}
                className={styles.productDetails}
                initial={{ opacity: 0, y: 15, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.35 }}
              >
                <div className={styles.productText}>
                  <span className={styles.productCategory}>
                    {activeProduct.category}
                  </span>

                  <h3>{activeProduct.name}</h3>

                  <p>{activeProduct.description}</p>

                  <span className={styles.priceLabel}>
                    {formatPrice(activeProduct.price)}
                  </span>
                </div>

                <div className={styles.productActions}>
                  <button
                    type="button"
                    className={`${styles.wishlistButton} ${
                      wishlist.includes(activeProduct.id)
                        ? styles.wishlisted
                        : ""
                    }`}
                    onClick={() => toggleWishlist(activeProduct.id)}
                    aria-label={
                      wishlist.includes(activeProduct.id)
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    aria-pressed={wishlist.includes(activeProduct.id)}
                  >
                    {wishlist.includes(activeProduct.id) ? "♥" : "♡"}
                  </button>

                  <button
                    type="button"
                    className={styles.addButton}
                    onClick={() => void addToCart(activeProduct)}
                    disabled={addingId === activeProduct.mongoId}
                    style={{
                      opacity: addingId === activeProduct.mongoId ? 0.65 : 1,
                      cursor:
                        addingId === activeProduct.mongoId
                          ? "wait"
                          : "pointer"
                    }}
                  >
                    <span>
                      {addingId === activeProduct.mongoId
                        ? "Adding..."
                        : "Add to Bag"}
                    </span>

                    <span className={styles.buttonArrow}>↗</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {message && (
              <p
                role="status"
                aria-live="polite"
                style={{
                  margin: "14px auto 0",
                  textAlign: "center",
                  color: "#dfc49a",
                  fontSize: "12px"
                }}
              >
                {message}
              </p>
            )}

            <div className={styles.bottomNavigation}>
              <button
                type="button"
                className={styles.navButton}
                onClick={() => goTo(-1)}
                aria-label="Previous bridal saree"
              >
                ←
              </button>

              <div className={styles.pagination}>
                {products.map((product, index) => (
                  <button
                    key={product.mongoId}
                    type="button"
                    className={`${styles.dot} ${
                      activeIndex === index ? styles.activeDot : ""
                    }`}
                    onClick={() => {
                      setActiveIndex(index);
                      setMessage("");
                    }}
                    aria-label={`Go to product ${index + 1}`}
                    aria-current={activeIndex === index ? "true" : undefined}
                  />
                ))}
              </div>

              <button
                type="button"
                className={styles.navButton}
                onClick={() => goTo(1)}
                aria-label="Next bridal saree"
              >
                →
              </button>

              <Link
                href="/cart"
                className={styles.cartIndicator}
                aria-label={`Shopping bag, ${cartCount} items`}
              >
                <span className={styles.cartIcon}>BAG</span>
                <span>{String(cartCount).padStart(2, "0")}</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
