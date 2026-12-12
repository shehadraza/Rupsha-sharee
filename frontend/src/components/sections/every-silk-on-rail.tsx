
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ArrowUpRight,
  ShoppingBag,
  Check,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "@/lib/api";
import styles from "./every-silk-on-rail.module.css";

type ProductVariant = {
  name?: string;
  color?: string;
  sku?: string;
  stock?: number;
};

type Product = {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  colors?: string[];
  variants?: ProductVariant[];
  stock?: number;
  material?: string;
  fabric?: string;
  occasion?: string[];
  isActive?: boolean;
};

type ProductsResponse = {
  success: boolean;
  products: Product[];
};

type FilterOption = {
  label: string;
  value: string;
};

const FILTERS: FilterOption[] = [
  { label: "All Sarees", value: "all" },
  { label: "Bridal", value: "bridal" },
  { label: "Wedding", value: "wedding" },
  { label: "Festive", value: "festive" },
  { label: "Traditional", value: "traditional" },
  { label: "Party", value: "party" },
];

const formatPrice = (price: number) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

function getImagePath(path?: string) {
  if (!path) return "";

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return path.startsWith("/") ? path : `/${path}`;
}

function getProductMaterial(product: Product) {
  return product.material || product.fabric || "Pure Silk";
}

function getProductOccasions(product: Product) {
  return (product.occasion || []).map((item) => item.toLowerCase());
}

export default function EverySilkOnRail() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");
  const [addedProductId, setAddedProductId] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest<ProductsResponse>(
        "/products?limit=50"
      );

      if (!response.success || !Array.isArray(response.products)) {
        throw new Error("Unable to load the silk collection.");
      }

      setProducts(
        response.products.filter(
          (product) =>
            product.isActive !== false &&
            Array.isArray(product.images) &&
            product.images.length >= 2 &&
            Boolean(product.images[1])
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the collection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return products;

    return products.filter((product) =>
      getProductOccasions(product).includes(activeFilter)
    );
  }, [products, activeFilter]);

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: products.length,
    };

    FILTERS.forEach((filter) => {
      if (filter.value === "all") return;

      counts[filter.value] = products.filter((product) =>
        getProductOccasions(product).includes(filter.value)
      ).length;
    });

    return counts;
  }, [products]);

  const closeModal = useCallback(() => {
    if (addingToCart) return;

    setSelectedProduct(null);
    setSelectedImage("");
    setCartMessage("");
    setCartError("");
  }, [addingToCart]);

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedImage(getImagePath(product.images[0]));
    setCartMessage("");
    setCartError("");
  };

  useEffect(() => {
    if (!selectedProduct) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedProduct, closeModal]);

  const handleAddToCart = async () => {
    if (!selectedProduct || addingToCart) return;

    setCartMessage("");
    setCartError("");

    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("rupsha_token")
        : null;

    if (!token) {
      setCartError("Please log in to add this saree to your bag.");
      return;
    }

    const variantSku = selectedProduct.variants?.[0]?.sku;

    if (!variantSku) {
      setCartError("This saree does not have a valid product variant.");
      return;
    }

    try {
      setAddingToCart(true);

      await apiRequest("/cart/items", {
        method: "POST",
        body: JSON.stringify({
          productId: selectedProduct._id,
          variantSku,
          quantity: 1,
        }),
      });

      setCartMessage("This saree has been added to your bag.");
      setAddedProductId(selectedProduct._id);
    } catch (err) {
      setCartError(
        err instanceof Error
          ? err.message
          : "Unable to add this saree to your bag."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  const additionalImages = selectedProduct?.images.slice(2) || [];

  const shiftFor = (index: number) => {
    if (!hoveredProduct) return 0;

    const activeIndex = filteredProducts.findIndex(
      (product) => product._id === hoveredProduct
    );

    if (activeIndex === -1 || activeIndex === index) return 0;

    const distance = index - activeIndex;
    const amount = Math.max(0, 22 - (Math.abs(distance) - 1) * 9);

    return Math.sign(distance) * amount;
  };

  return (

    <>

  <section
    id="every-silk-on-rail"
    className={styles.section}
  ></section>
      <section
        className={`${styles.rail} ${
          selectedProduct ? styles.isFocus : ""
        }`}
        id="rack"
      >
        <motion.div
          className={styles.railHeading}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className={styles.eyebrow}>THE RUPSHA COLLECTION</span>

          <h2 className={styles.railTitle}>
            Every silk, <span>on the</span> <em>rail.</em>
          </h2>

          <p className={styles.subtitle}>
            A closer look at the silks we hold dear. Find the drape that feels
            like yours.
          </p>
        </motion.div>

        <div className={styles.railPills} aria-label="Filter sarees">
          <span className={styles.browsePill}>
            Browse <i>▾</i>
          </span>

          {FILTERS.map((filter) => (
            <button
              type="button"
              key={filter.value}
              className={`${styles.pill} ${
                activeFilter === filter.value ? styles.pillActive : ""
              }`}
              onClick={() => {
                setHoveredProduct(null);
                setActiveFilter(filter.value);
              }}
              aria-pressed={activeFilter === filter.value}
            >
              {filter.label}

              <span className={styles.pillCount}>
                {filterCounts[filter.value] || 0}
              </span>

              {activeFilter === filter.value ? (
                <span className={styles.pillDot}>→</span>
              ) : (
                <i>▾</i>
              )}
            </button>
          ))}
        </div>

        {loading && (
          <div className={styles.loadingState}>
            <span className={styles.loader} />
            <p>Preparing the silk collection...</p>
          </div>
        )}

        {!loading && error && (
          <div className={styles.errorState}>
            <AlertCircle size={19} />
            <p>{error}</p>
            <button type="button" onClick={() => void loadProducts()}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <div className={styles.emptyState}>
            <span className={styles.emptyMark}>R</span>
            <h3>No sarees in this collection yet.</h3>
            <p>Try another filter to explore the RUPSHA collection.</p>
            <button
              type="button"
              onClick={() => setActiveFilter("all")}
            >
              View all sarees
            </button>
          </div>
        )}

        {!loading && !error && filteredProducts.length > 0 && (
          <div className={styles.railStage}>
            <div className={styles.railTop}>
              <span>THE SILK RAIL</span>
              <span className={styles.railCount}>
                {String(filteredProducts.length).padStart(2, "0")} PIECES
              </span>
            </div>

            <div className={styles.railViewport}>
              <div className={styles.railTrack}>
                <span className={styles.railBar} />

                {filteredProducts.map((product, index) => {
                  const cutout = getImagePath(product.images[1]);

                  return (
                    <motion.button
                      type="button"
                      key={product._id}
                      className={`${styles.ritem} ${
                        hoveredProduct === product._id
                          ? styles.isHover
                          : ""
                      }`}
                      style={
                        {
                          "--shift": `${shiftFor(index)}px`,
                          "--i": index,
                          "--hanger-delay": `${index * 70}ms`,
                        } as CSSProperties
                      }
                      initial={{ opacity: 0, x: 100, filter: "blur(5px)" }}
                      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{
                        duration: 0.7,
                        delay: index * 0.055,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onMouseEnter={() => setHoveredProduct(product._id)}
                      onMouseLeave={() => setHoveredProduct(null)}
                      onFocus={() => setHoveredProduct(product._id)}
                      onBlur={() => setHoveredProduct(null)}
                      onClick={() => openProduct(product)}
                      aria-label={`View ${product.name}`}
                    >
                      <span className={styles.hangerHook}>
                        <svg
                          viewBox="0 0 50 54"
                          aria-hidden="true"
                          className={styles.hangerHookSvg}
                        >
                          <defs>
                            <linearGradient
                              id={`hookGold-${product._id}`}
                              x1="0"
                              y1="0"
                              x2="50"
                              y2="50"
                            >
                              <stop stopColor="#f2d99c" />
                              <stop offset=".48" stopColor="#9c7138" />
                              <stop offset="1" stopColor="#e7c77e" />
                            </linearGradient>
                          </defs>

                          <path
                            d="M25 3 C25 3 34 3 34 12 C34 18 25 19 25 27"
                            fill="none"
                            stroke={`url(#hookGold-${product._id})`}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />

                          <path
                            d="M25 27 L5 43 Q25 49 45 43 L25 27"
                            fill="none"
                            stroke={`url(#hookGold-${product._id})`}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>

                      <span className={styles.hangerThread} />

                      <span className={styles.garment}>
                        <span className={styles.hangerCutout}>
                          <img
                            src={cutout}
                            alt={`${product.name} saree`}
                            loading={index > 3 ? "lazy" : "eager"}
                          />
                        </span>
                        <span className={styles.garmentShine} />
                      </span>

                      <span className={styles.ritemShadow} />

                      <span className={styles.hangerInfo}>
                        <span className={styles.hangerMaterial}>
                          {getProductMaterial(product)}
                        </span>

                        <span className={styles.hangerName}>
                          {product.name}
                        </span>

                        <span className={styles.hangerPrice}>
                          {formatPrice(product.price)}
                        </span>
                      </span>

                      <span className={styles.viewProduct}>
                        <ArrowUpRight size={15} />
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className={styles.bottomNote}>
          <span className={styles.bottomLine} />
          <p>
            Every drape carries a story. Find the one that tells yours.
          </p>
          <span className={styles.bottomLine} />
        </div>
      </section>

      <AnimatePresence>
        {selectedProduct && (
          <motion.div
            className={styles.focus}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <button
              type="button"
              className={styles.focusClose}
              onClick={closeModal}
              disabled={addingToCart}
              aria-label="Close product details"
            >
              Close <X size={14} />
            </button>

            <motion.button
              type="button"
              className={`${styles.focusArrow} ${styles.focusArrowLeft}`}
              onClick={() => {
                const currentIndex = filteredProducts.findIndex(
                  (product) => product._id === selectedProduct._id
                );
                const previousIndex =
                  (currentIndex - 1 + filteredProducts.length) %
                  filteredProducts.length;
                openProduct(filteredProducts[previousIndex]);
              }}
              aria-label="Previous product"
              disabled={filteredProducts.length < 2 || addingToCart}
            >
              ‹
            </motion.button>

            <motion.button
              type="button"
              className={`${styles.focusArrow} ${styles.focusArrowRight}`}
              onClick={() => {
                const currentIndex = filteredProducts.findIndex(
                  (product) => product._id === selectedProduct._id
                );
                const nextIndex =
                  (currentIndex + 1) % filteredProducts.length;
                openProduct(filteredProducts[nextIndex]);
              }}
              aria-label="Next product"
              disabled={filteredProducts.length < 2 || addingToCart}
            >
              ›
            </motion.button>

            <motion.div
              className={styles.focusCard}
              key={selectedProduct._id}
              initial={{ opacity: 0, y: 35, scale: 0.92, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className={styles.focusImageWrap}>
                <span className={styles.focusImageLabel}>
                  RUPSHA · SILK COLLECTION
                </span>

                <img
                  className={styles.focusImage}
                  src={
                    selectedImage ||
                    getImagePath(selectedProduct.images[0])
                  }
                  alt={selectedProduct.name}
                />

                <span className={styles.focusImageShadow} />
              </div>

              {additionalImages.length > 0 && (
                <div className={styles.imageThumbnails}>
                  {[selectedProduct.images[0], ...additionalImages].map(
                    (image, index) => {
                      const imagePath = getImagePath(image);

                      return (
                        <button
                          type="button"
                          key={`${image}-${index}`}
                          className={`${styles.thumbnail} ${
                            selectedImage === imagePath
                              ? styles.thumbnailActive
                              : ""
                          }`}
                          onClick={() => setSelectedImage(imagePath)}
                          aria-label={`View product photo ${index + 1}`}
                          aria-pressed={selectedImage === imagePath}
                        >
                          <img src={imagePath} alt="" />
                        </button>
                      );
                    }
                  )}
                </div>
              )}

              <span className={styles.focusEyebrow}>
                {getProductMaterial(selectedProduct)}
              </span>

              <h3 className={styles.focusName}>{selectedProduct.name}</h3>

              <p className={styles.focusDescription}>
                {selectedProduct.shortDescription ||
                  selectedProduct.description ||
                  "A beautiful silk saree from the RUPSHA collection."}
              </p>

              <div className={styles.focusPrice}>
                {formatPrice(selectedProduct.price)}

                {Boolean(
                  selectedProduct.compareAtPrice &&
                    selectedProduct.compareAtPrice > selectedProduct.price
                ) && (
                  <span>
                    {formatPrice(selectedProduct.compareAtPrice || 0)}
                  </span>
                )}
              </div>

              <div className={styles.focusDivider} />

              <div className={styles.focusMeta}>
                <div>
                  <span>COLOUR</span>
                  <strong>
                    {selectedProduct.colors?.join(", ") || "As shown"}
                  </strong>
                </div>

                <div>
                  <span>FABRIC</span>
                  <strong>{getProductMaterial(selectedProduct)}</strong>
                </div>

                <div>
                  <span>AVAILABILITY</span>
                  <strong>
                    {typeof selectedProduct.stock === "number"
                      ? selectedProduct.stock > 0
                        ? "In stock"
                        : "Out of stock"
                      : "Contact us"}
                  </strong>
                </div>
              </div>

              {selectedProduct.variants &&
                selectedProduct.variants.length > 0 && (
                  <div className={styles.variantInfo}>
                    <span>VARIANT</span>
                    <strong>
                      {selectedProduct.variants
                        .map(
                          (variant) =>
                            variant.color || variant.name || "Standard"
                        )
                        .filter(Boolean)
                        .join(" · ")}
                    </strong>
                  </div>
                )}

              {cartMessage && (
                <p className={styles.successMessage}>
                  <Check size={15} />
                  {cartMessage}
                </p>
              )}

              {cartError && (
                <p className={styles.cartError}>
                  <AlertCircle size={15} />
                  {cartError}
                </p>
              )}

              {cartError.startsWith("Please log in") && (
                <Link href="/login" className={styles.loginLink}>
                  Log in to continue <ArrowUpRight size={14} />
                </Link>
              )}

              <button
                type="button"
                className={`${styles.addButton} ${
                  addedProductId === selectedProduct._id && cartMessage
                    ? styles.addedButton
                    : ""
                }`}
                onClick={() => void handleAddToCart()}
                disabled={
                  addingToCart ||
                  (typeof selectedProduct.stock === "number" &&
                    selectedProduct.stock <= 0)
                }
              >
                {addingToCart ? (
                  "ADDING TO BAG..."
                ) : addedProductId === selectedProduct._id && cartMessage ? (
                  <>
                    <Check size={17} /> ADDED TO BAG
                  </>
                ) : (
                  <>
                    <ShoppingBag size={17} /> ADD TO BAG
                  </>
                )}
              </button>

              <Link
                href={`/products/${selectedProduct.slug}`}
                className={styles.detailsLink}
              >
                VIEW FULL PRODUCT DETAILS <ArrowUpRight size={14} />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
