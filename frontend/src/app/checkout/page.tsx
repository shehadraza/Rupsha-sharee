
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import styles from "./checkout.module.css";

type Address = {
  _id: string;
  label: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode?: string;
  isDefault?: boolean;
};

type AddressResponse = {
  success: boolean;
  addresses: Address[];
  message?: string;
};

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
  };
  variant?: {
    name?: string;
    sku?: string;
  };
};

type CartResponse = {
  success: boolean;
  cart: {
    items: CartItem[];
    subtotal: number;
    totalItems: number;
  };
};

type PaymentMethod =
  | "cod"
  | "bkash"
  | "nagad"
  | "rocket"
  | "card";

type Order = {
  _id?: string;
  orderNumber?: string;
  subtotal?: number;
  shippingFee?: number;
  discountAmount?: number;
  total?: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  transactionId?: string;
  status?: string;
};

type CheckoutResponse = {
  success: boolean;
  message: string;
  order: Order;
};

type PaymentResponse = {
  success: boolean;
  demo: boolean;
  message: string;
  order: Order;
};

type AddressForm = {
  label: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode: string;
  isDefault: boolean;
};

const emptyAddress: AddressForm = {
  label: "Home",
  recipientName: "",
  phone: "",
  division: "",
  district: "",
  area: "",
  addressLine: "",
  postalCode: "",
  isDefault: false,
};

const paymentOptions: {
  value: PaymentMethod;
  title: string;
  description: string;
  icon: string;
}[] = [
  {
    value: "cod",
    title: "Cash on Delivery",
    description: "Pay when your order reaches your doorstep.",
    icon: "৳",
  },
  {
    value: "bkash",
    title: "bKash",
    description: "Simulated bKash payment for demonstration.",
    icon: "b",
  },
  {
    value: "nagad",
    title: "Nagad",
    description: "Simulated Nagad payment for demonstration.",
    icon: "N",
  },
  {
    value: "rocket",
    title: "Rocket",
    description: "Simulated Rocket payment for demonstration.",
    icon: "R",
  },
  {
    value: "card",
    title: "Credit / Debit Card",
    description: "Simulated card payment for demonstration.",
    icon: "▤",
  },
];

function formatPrice(value: number) {
  return `৳${Number(value || 0).toLocaleString("en-BD")}`;
}

function paymentMethodName(method?: PaymentMethod) {
  const option = paymentOptions.find((item) => item.value === method);
  return option?.title || "Cash on Delivery";
}

export default function CheckoutPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [items, setItems] = useState<CartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  const [addressForm, setAddressForm] = useState<AddressForm>(emptyAddress);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [couponCode, setCouponCode] = useState("");
  const [customerNote, setCustomerNote] = useState("");

  const [error, setError] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentFailed, setPaymentFailed] = useState(false);

  const [pendingPaymentOrder, setPendingPaymentOrder] =
    useState<Order | null>(null);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  const loadCheckoutData = useCallback(async () => {
    setLoading(true);
    setError("");

    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("rupsha_token")
        : null;

    if (!token) {
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }

    setIsAuthenticated(true);

    try {
      const [addressResponse, cartResponse] = await Promise.all([
        apiRequest<AddressResponse>("/auth/addresses"),
        apiRequest<CartResponse>("/api/cart"),
      ]);

      const savedAddresses = addressResponse.addresses || [];
      const cartItems = cartResponse.cart?.items || [];

      setAddresses(savedAddresses);
      setItems(cartItems);
      setSubtotal(cartResponse.cart?.subtotal || 0);

      setSelectedAddressId((current) => {
        if (
          current &&
          savedAddresses.some((address) => address._id === current)
        ) {
          return current;
        }

        const defaultAddress = savedAddresses.find(
          (address) => address.isDefault
        );

        return defaultAddress?._id || savedAddresses[0]?._id || "";
      });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load checkout information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCheckoutData();
  }, [loadCheckoutData]);

  const updateAddressField = (
    field: keyof AddressForm,
    value: string | boolean
  ) => {
    setAddressForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleAddAddress = async () => {
    setError("");
    setSavingAddress(true);

    try {
      const response = await apiRequest<AddressResponse>(
        "/auth/addresses",
        {
          method: "POST",
          body: JSON.stringify({
            ...addressForm,
            postalCode: addressForm.postalCode.trim() || undefined,
          }),
        }
      );

      const updatedAddresses = response.addresses || [];
      setAddresses(updatedAddresses);

      const newlyAddedAddress =
        updatedAddresses.find(
          (address) =>
            address.recipientName === addressForm.recipientName &&
            address.phone === addressForm.phone
        ) || updatedAddresses[updatedAddresses.length - 1];

      if (newlyAddedAddress) {
        setSelectedAddressId(newlyAddedAddress._id);
      }

      setAddressForm(emptyAddress);
      setShowAddressForm(false);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not save this address."
      );
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async () => {
    setError("");
    setPaymentMessage("");
    setPaymentFailed(false);

    if (!selectedAddressId) {
      setError("Please select a delivery address.");
      return;
    }

    if (items.length === 0) {
      setError("Your cart is empty. Add products before placing an order.");
      return;
    }

    if (items.some((item) => !item.available)) {
      setError(
        "One or more products are currently unavailable. Please review your cart."
      );
      return;
    }

    setPlacingOrder(true);

    try {
      const response = await apiRequest<CheckoutResponse>("/checkout", {
        method: "POST",
        body: JSON.stringify({
          addressId: selectedAddressId,
          paymentMethod,
          couponCode: couponCode.trim() || undefined,
          customerNote: customerNote.trim(),
        }),
      });

      if (paymentMethod === "cod") {
        setSuccessOrder(response.order);
        setSuccessMessage(
          response.message || "Your order has been placed successfully."
        );
      } else {
        setPendingPaymentOrder(response.order);
        setPaymentMessage(
          "Your order has been created. Complete the demo payment below."
        );
      }

      setItems([]);
      setSubtotal(0);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We could not place your order. Please try again."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleDemoPayment = async (outcome: "confirm" | "fail") => {
    if (!pendingPaymentOrder?.orderNumber) {
      setError("Order information is missing. Please contact support.");
      return;
    }

    setError("");
    setPaymentMessage("");
    setProcessingPayment(true);

    try {
      const endpoint =
        outcome === "confirm"
          ? "/payments/demo/confirm"
          : "/payments/demo/fail";

      const response = await apiRequest<PaymentResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify({
          orderNumber: pendingPaymentOrder.orderNumber,
        }),
      });

      if (outcome === "confirm") {
        setSuccessOrder(response.order);
        setSuccessMessage(response.message);
        setPendingPaymentOrder(null);
        setPaymentFailed(false);
      } else {
        setPendingPaymentOrder(response.order);
        setPaymentFailed(true);
        setPaymentMessage(
          response.message || "Demo payment failed. You can try again."
        );
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Payment could not be processed. Please try again."
      );
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingState}>
          <span className={styles.loader} />
          <p>Preparing your checkout...</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className={styles.page}>
        <div className={styles.messageCard}>
          <span className={styles.eyebrow}>YOUR RUPSHA ACCOUNT</span>
          <h1>Sign in to continue</h1>
          <p>
            Please sign in to your account before completing your order.
          </p>
          <Link href="/account" className={styles.primaryButton}>
            Sign in to your account
          </Link>
          <Link href="/cart" className={styles.textLink}>
            Return to cart
          </Link>
        </div>
      </main>
    );
  }

  if (successOrder) {
    const isCashOnDelivery = successOrder.paymentMethod === "cod";

    return (
      <main className={styles.page}>
        <section className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <span className={styles.eyebrow}>
            THANK YOU FOR CHOOSING RUPSHA
          </span>
          <h1>
            {isCashOnDelivery
              ? "Your order has been placed."
              : "Your payment is confirmed."}
          </h1>
          <p>{successMessage}</p>

          {successOrder.orderNumber && (
            <div className={styles.orderNumber}>
              <span>ORDER NUMBER</span>
              <strong>{successOrder.orderNumber}</strong>
            </div>
          )}

          <div className={styles.successDetails}>
            <div>
              <span>Payment method</span>
              <strong>
                {paymentMethodName(successOrder.paymentMethod)}
              </strong>
            </div>
            <div>
              <span>Payment status</span>
              <strong>
                {isCashOnDelivery ? "Pay on delivery" : "Paid (Demo)"}
              </strong>
            </div>
            {typeof successOrder.total === "number" && (
              <div>
                <span>Order total</span>
                <strong>{formatPrice(successOrder.total)}</strong>
              </div>
            )}
            {typeof successOrder.shippingFee === "number" && (
              <div>
                <span>Delivery fee</span>
                <strong>{formatPrice(successOrder.shippingFee)}</strong>
              </div>
            )}
          </div>

          {successOrder.transactionId && (
            <div className={styles.transactionBox}>
              <span>DEMO TRANSACTION ID</span>
              <strong>{successOrder.transactionId}</strong>
            </div>
          )}

          <p className={styles.successNote}>
            {isCashOnDelivery
              ? "Your payment will be collected when your order is delivered."
              : "This was a simulated demo payment. No real money was charged."}
          </p>

          <Link href="/" className={styles.primaryButton}>
            Continue exploring RUPSHA
          </Link>
        </section>
      </main>
    );
  }

  if (pendingPaymentOrder) {
    const selectedPayment = paymentOptions.find(
      (option) => option.value === pendingPaymentOrder.paymentMethod
    );

    return (
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.header}>
            <span className={styles.eyebrow}>RUPSHA / DEMO PAYMENT</span>
            <h1>Complete your payment</h1>
            <p>
              This is a demonstration payment screen. No real money will be
              charged.
            </p>
          </header>

          {error && (
            <div className={styles.errorMessage} role="alert">
              {error}
            </div>
          )}

          <section className={styles.paymentPanel}>
            <div className={styles.demoLabel}>DEMO PAYMENT ENVIRONMENT</div>

            <div className={styles.paymentProvider}>
              <span className={styles.paymentIcon}>
                {selectedPayment?.icon || "৳"}
              </span>
              <div>
                <span className={styles.eyebrow}>SELECTED METHOD</span>
                <h2>{paymentMethodName(pendingPaymentOrder.paymentMethod)}</h2>
                <p>
                  {selectedPayment?.description ||
                    "Simulated payment for demonstration."}
                </p>
              </div>
            </div>

            <div className={styles.paymentOrderInfo}>
              <div>
                <span>Order number</span>
                <strong>{pendingPaymentOrder.orderNumber}</strong>
              </div>
              <div>
                <span>Amount to simulate</span>
                <strong>
                  {formatPrice(pendingPaymentOrder.total || 0)}
                </strong>
              </div>
              <div>
                <span>Current payment status</span>
                <strong>
                  {paymentFailed ? "Failed — retry available" : "Pending"}
                </strong>
              </div>
            </div>

            {paymentMessage && (
              <div
                className={
                  paymentFailed
                    ? styles.paymentFailure
                    : styles.paymentInfo
                }
                role="status"
              >
                {paymentMessage}
              </div>
            )}

            <div className={styles.simulationNotice}>
              <strong>How this demo works</strong>
              <p>
                Choose a result below to test the payment flow. Success will
                mark the order as paid. Failure will keep the order available
                for another attempt.
              </p>
            </div>

            <div className={styles.simulationActions}>
              <button
                type="button"
                className={styles.simulateSuccessButton}
                disabled={processingPayment}
                onClick={() => void handleDemoPayment("confirm")}
              >
                {processingPayment
                  ? "Processing..."
                  : "✓ Simulate Success"}
              </button>

              <button
                type="button"
                className={styles.simulateFailureButton}
                disabled={processingPayment}
                onClick={() => void handleDemoPayment("fail")}
              >
                {processingPayment
                  ? "Processing..."
                  : "× Simulate Failure"}
              </button>
            </div>

            <p className={styles.demoDisclaimer}>
              RUPSHA demo checkout · No real payment gateway is connected.
            </p>
          </section>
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
          <span className={styles.eyebrow}>RUPSHA / CHECKOUT</span>
          <h1>Complete your order</h1>
          <p>A thoughtful final step before your silk finds its way to you.</p>
        </header>

        {error && (
          <div className={styles.errorMessage} role="alert">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className={styles.messageCard}>
            <span className={styles.eyebrow}>YOUR BAG IS WAITING</span>
            <h2>Your cart is currently empty.</h2>
            <p>Explore the collection and find something extraordinary.</p>
            <Link href="/#pick-a-silk" className={styles.primaryButton}>
              Explore the collection
            </Link>
          </div>
        ) : (
          <div className={styles.checkoutGrid}>
            <div className={styles.mainColumn}>
              <section className={styles.section}>
                <div className={styles.sectionHeading}>
                  <div>
                    <span className={styles.step}>01</span>
                    <h2>Delivery address</h2>
                  </div>
                  <span className={styles.sectionHint}>
                    Where should we deliver?
                  </span>
                </div>

                {addresses.length > 0 ? (
                  <div className={styles.addressList}>
                    {addresses.map((address) => (
                      <label
                        key={address._id}
                        className={`${styles.addressCard} ${
                          selectedAddressId === address._id
                            ? styles.addressSelected
                            : ""
                        }`}
                      >
                        <input
                          type="radio"
                          name="deliveryAddress"
                          value={address._id}
                          checked={selectedAddressId === address._id}
                          onChange={() => setSelectedAddressId(address._id)}
                        />
                        <span className={styles.radioMark} />
                        <span className={styles.addressContent}>
                          <span className={styles.addressTitle}>
                            <strong>{address.label}</strong>
                            {address.isDefault && (
                              <span className={styles.defaultTag}>
                                DEFAULT
                              </span>
                            )}
                          </span>
                          <strong>{address.recipientName}</strong>
                          <span>{address.phone}</span>
                          <span>
                            {address.addressLine}, {address.area},{" "}
                            {address.district}, {address.division}
                            {address.postalCode
                              ? ` - ${address.postalCode}`
                              : ""}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <div className={styles.noAddress}>
                    <p>You have not added a delivery address yet.</p>
                  </div>
                )}

                <button
                  type="button"
                  className={styles.addAddressButton}
                  onClick={() => setShowAddressForm((current) => !current)}
                >
                  {showAddressForm
                    ? "− Close address form"
                    : "+ Add a new address"}
                </button>

                {showAddressForm && (
                  <div className={styles.addressForm}>
                    <h3>Add delivery details</h3>

                    <div className={styles.formGrid}>
                      <label className={styles.field}>
                        <span>Address label</span>
                        <select
                          value={addressForm.label}
                          onChange={(event) =>
                            updateAddressField("label", event.target.value)
                          }
                        >
                          <option value="Home">Home</option>
                          <option value="Office">Office</option>
                          <option value="Other">Other</option>
                        </select>
                      </label>

                      <label className={styles.field}>
                        <span>Recipient name</span>
                        <input
                          required
                          minLength={2}
                          maxLength={80}
                          value={addressForm.recipientName}
                          onChange={(event) =>
                            updateAddressField(
                              "recipientName",
                              event.target.value
                            )
                          }
                          placeholder="Full name"
                        />
                      </label>

                      <label className={styles.field}>
                        <span>Phone number</span>
                        <input
                          required
                          minLength={5}
                          maxLength={20}
                          value={addressForm.phone}
                          onChange={(event) =>
                            updateAddressField("phone", event.target.value)
                          }
                          placeholder="01XXXXXXXXX"
                        />
                      </label>

                      <label className={styles.field}>
                        <span>Division</span>
                        <input
                          required
                          minLength={2}
                          maxLength={80}
                          value={addressForm.division}
                          onChange={(event) =>
                            updateAddressField("division", event.target.value)
                          }
                          placeholder="Division"
                        />
                      </label>

                      <label className={styles.field}>
                        <span>District</span>
                        <input
                          required
                          minLength={2}
                          maxLength={80}
                          value={addressForm.district}
                          onChange={(event) =>
                            updateAddressField("district", event.target.value)
                          }
                          placeholder="District"
                        />
                      </label>

                      <label className={styles.field}>
                        <span>Area / Thana</span>
                        <input
                          required
                          minLength={2}
                          maxLength={100}
                          value={addressForm.area}
                          onChange={(event) =>
                            updateAddressField("area", event.target.value)
                          }
                          placeholder="Area or thana"
                        />
                      </label>

                      <label className={`${styles.field} ${styles.fullField}`}>
                        <span>Full address</span>
                        <textarea
                          required
                          minLength={5}
                          maxLength={250}
                          rows={3}
                          value={addressForm.addressLine}
                          onChange={(event) =>
                            updateAddressField(
                              "addressLine",
                              event.target.value
                            )
                          }
                          placeholder="House, road, building, apartment..."
                        />
                      </label>

                      <label className={styles.field}>
                        <span>Postal code (optional)</span>
                        <input
                          maxLength={15}
                          value={addressForm.postalCode}
                          onChange={(event) =>
                            updateAddressField(
                              "postalCode",
                              event.target.value
                            )
                          }
                          placeholder="Postal code"
                        />
                      </label>
                    </div>

                    <label className={styles.defaultCheckbox}>
                      <input
                        type="checkbox"
                        checked={addressForm.isDefault}
                        onChange={(event) =>
                          updateAddressField(
                            "isDefault",
                            event.target.checked
                          )
                        }
                      />
                      Set as my default address
                    </label>

                    <button
                      type="button"
                      className={styles.primaryButton}
                      disabled={
                        savingAddress ||
                        !addressForm.recipientName.trim() ||
                        !addressForm.phone.trim() ||
                        !addressForm.division.trim() ||
                        !addressForm.district.trim() ||
                        !addressForm.area.trim() ||
                        !addressForm.addressLine.trim()
                      }
                      onClick={() => void handleAddAddress()}
                    >
                      {savingAddress ? "Saving address..." : "Save address"}
                    </button>
                  </div>
                )}
              </section>

              <section className={styles.section}>
                <div className={styles.sectionHeading}>
                  <div>
                    <span className={styles.step}>02</span>
                    <h2>Payment method</h2>
                  </div>
                  <span className={styles.sectionHint}>
                    Choose how to pay
                  </span>
                </div>

                <div className={styles.paymentOptions}>
                  {paymentOptions.map((option) => (
                    <label
                      key={option.value}
                      className={`${styles.paymentOption} ${
                        paymentMethod === option.value
                          ? styles.paymentOptionSelected
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={paymentMethod === option.value}
                        onChange={() => setPaymentMethod(option.value)}
                      />
                      <span className={styles.paymentOptionIcon}>
                        {option.icon}
                      </span>
                      <span className={styles.paymentOptionContent}>
                        <strong>{option.title}</strong>
                        <small>{option.description}</small>
                      </span>
                      <span className={styles.radioMark} />
                    </label>
                  ))}
                </div>

                {paymentMethod !== "cod" && (
                  <div className={styles.demoNotice}>
                    <strong>Demo payment mode</strong>
                    <p>
                      This is a simulated payment experience. No real money
                      will be charged and no payment provider is connected.
                    </p>
                  </div>
                )}
              </section>

              <section className={styles.section}>
                <div className={styles.sectionHeading}>
                  <div>
                    <span className={styles.step}>03</span>
                    <h2>Anything we should know?</h2>
                  </div>
                </div>

                <label className={styles.field}>
                  <span>Order note (optional)</span>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={customerNote}
                    onChange={(event) => setCustomerNote(event.target.value)}
                    placeholder="Delivery instructions or a special note..."
                  />
                </label>
              </section>
            </div>

            <aside className={styles.summaryColumn}>
              <div className={styles.summaryCard}>
                <span className={styles.eyebrow}>YOUR SELECTION</span>
                <h2>Order summary</h2>

                <div className={styles.productList}>
                  {items.map((item) => (
                    <div className={styles.productRow} key={item.itemId}>
                      <div className={styles.productImage}>
                        {item.product.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                          />
                        ) : (
                          <span>R</span>
                        )}
                        <small>{item.quantity}</small>
                      </div>
                      <div className={styles.productInfo}>
                        <strong>{item.product.name}</strong>
                        {item.variant?.name && (
                          <span>{item.variant.name}</span>
                        )}
                        <span>Qty: {item.quantity}</span>
                      </div>
                      <strong className={styles.linePrice}>
                        {formatPrice(item.lineTotal)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className={styles.couponField}>
                  <label htmlFor="couponCode">Have a coupon?</label>
                  <input
                    id="couponCode"
                    value={couponCode}
                    onChange={(event) => setCouponCode(event.target.value)}
                    placeholder="Enter coupon code"
                    maxLength={40}
                  />
                  <small>
                    Your coupon will be validated when you place the order.
                  </small>
                </div>

                <div className={styles.summaryLines}>
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>
                  <div>
                    <span>Delivery fee</span>
                    <strong>Calculated at checkout</strong>
                  </div>
                </div>

                <p className={styles.finalTotalNote}>
                  Final delivery fee, discount and payable total will be
                  calculated securely by the server.
                </p>

                <button
                  type="button"
                  className={styles.placeOrderButton}
                  disabled={
                    placingOrder ||
                    items.length === 0 ||
                    !selectedAddressId ||
                    items.some((item) => !item.available)
                  }
                  onClick={() => void handlePlaceOrder()}
                >
                  {placingOrder
                    ? "Placing your order..."
                    : paymentMethod === "cod"
                      ? "Place my order"
                      : "Continue to demo payment"}
                  <span>→</span>
                </button>

                <p className={styles.secureNote}>
                  Your order details are processed securely.
                </p>
                <Link href="/cart" className={styles.editCartLink}>
                  ← Edit your bag
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
