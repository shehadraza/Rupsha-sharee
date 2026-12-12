
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import styles from "./cart.module.css";

type CartItem = {
  itemId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  available: boolean;
  product: {
    _id: string;
    name: string;
    slug: string;
    images?: string[];
    stock?: number;
  };
  variant?: {
    name?: string;
    sku?: string;
  };
};

type CartData = {
  items: CartItem[];
  subtotal: number;
  totalItems: number;
};

type CartResponse = {
  success: boolean;
  cart: CartData;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0
  }).format(price);

export default function CartPage() {
  const [cart, setCart] = useState<CartData>({
    items: [],
    subtotal: 0,
    totalItems: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadCart = useCallback(async () => {
    try {
      const response = await apiRequest<CartResponse>("/api/cart");

      setCart(
        response.cart || {
          items: [],
          subtotal: 0,
          totalItems: 0
        }
      );

      setError("");
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load your shopping bag."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = window.localStorage.getItem("rupsha_token");

    if (!token) {
      setError("Please sign in to view your shopping bag.");
      setLoading(false);
      return;
    }

    void loadCart();
  }, [loadCart]);

  const updateQuantity = async (item: CartItem, quantity: number) => {
    if (quantity < 1 || quantity > 99) return;

    try {
      setUpdatingId(item.itemId);

      await apiRequest(`/api/cart/items/${item.itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity })
      });

      await loadCart();
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Unable to update quantity."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      setUpdatingId(itemId);

      await apiRequest(`/api/cart/items/${itemId}`, {
        method: "DELETE"
      });

      await loadCart();
    } catch (removeError) {
      setError(
        removeError instanceof Error
          ? removeError.message
          : "Unable to remove this item."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <main className={styles.page}>
        <p className={styles.status}>Loading your shopping bag...</p>
      </main>
    );
  }

  if (error && cart.items.length === 0) {
    return (
      <main className={styles.page}>
        <div className={styles.empty}>
          <span className={styles.eyebrow}>RUPSHA PRIVATE COLLECTION</span>
          <h1>Your Bag</h1>
          <p>{error}</p>
          <Link href="/" className={styles.continueButton}>
            Return to Collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <Link href="/" className={styles.backLink}>
            ← Continue shopping
          </Link>

          <span className={styles.eyebrow}>RUPSHA PRIVATE COLLECTION</span>

          <h1>Your Shopping Bag</h1>

          <p>
            {cart.totalItems} {cart.totalItems === 1 ? "piece" : "pieces"}{" "}
            selected for you.
          </p>
        </header>

        {error && <p className={styles.error}>{error}</p>}

        {cart.items.length === 0 ? (
          <div className={styles.empty}>
            <h2>Your bag is waiting.</h2>
            <p>Discover the bridal pieces created for unforgettable moments.</p>
            <Link href="/#bridal-collection" className={styles.continueButton}>
              Explore Bridal Collection
            </Link>
          </div>
        ) : (
          <div className={styles.layout}>
            <section className={styles.items}>
              {cart.items.map((item) => (
                <article className={styles.item} key={item.itemId}>
                  <div className={styles.imageWrap}>
                    <Image
                      src={
                        item.product.images?.[0] ||
                        "/images/bridal-collection/bridal-01.jpg"
                      }
                      alt={item.product.name}
                      fill
                      sizes="(max-width: 640px) 110px, 150px"
                      className={styles.image}
                    />
                  </div>

                  <div className={styles.itemDetails}>
                    <span className={styles.itemLabel}>RUPSHA BRIDAL</span>

                    <h2>{item.product.name}</h2>

                    {item.variant?.name && (
                      <p className={styles.variant}>{item.variant.name}</p>
                    )}

                    <p className={styles.unitPrice}>
                      {formatPrice(item.unitPrice)}
                    </p>

                    <div className={styles.itemBottom}>
                      <div className={styles.quantity}>
                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(item, item.quantity - 1)
                          }
                          disabled={
                            item.quantity <= 1 ||
                            updatingId === item.itemId
                          }
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(item, item.quantity + 1)
                          }
                          disabled={
                            item.quantity >= 99 ||
                            updatingId === item.itemId
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => void removeItem(item.itemId)}
                        disabled={updatingId === item.itemId}
                      >
                        {updatingId === item.itemId ? "Updating..." : "Remove"}
                      </button>
                    </div>
                  </div>

                  <div className={styles.lineTotal}>
                    {formatPrice(item.lineTotal)}
                  </div>
                </article>
              ))}
            </section>

            <aside className={styles.summary}>
              <span className={styles.eyebrow}>ORDER SUMMARY</span>

              <h2>Bag Summary</h2>

              <div className={styles.summaryRow}>
                <span>Items</span>
                <span>{cart.totalItems}</span>
              </div>

              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>

              <div className={styles.summaryTotal}>
                <span>Total</span>
                <strong>{formatPrice(cart.subtotal)}</strong>
              </div>

              <Link href="/checkout" className={styles.checkoutButton}>
                Proceed to Checkout <span>↗</span>
              </Link>

              <p className={styles.note}>
                Delivery charges and final details will be confirmed at
                checkout.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
