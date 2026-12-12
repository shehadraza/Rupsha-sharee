
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserRound,
  MapPin,
  Package,
  ShieldCheck,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  House,
  RefreshCw,
  ArrowUpRight,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import styles from "./account-dashboard.module.css";

type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt?: string;
};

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
  isDefault: boolean;
};

type OrderItem = {
  productName: string;
  image?: string;
  variantName?: string;
  color?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

type Order = {
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
};

type Tracking = {
  orderNumber: string;
  currentStatus: string;
  trackingNumber?: string;
  history: {
    status: string;
    note: string;
    changedAt: string;
  }[];
  orderDate: string;
  lastUpdated: string;
};

type Tab = "overview" | "profile" | "addresses" | "orders" | "security";

const emptyAddress = {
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

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

const money = (value: number) =>
  `৳${Number(value || 0).toLocaleString("en-BD")}`;

export default function AccountDashboard() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");

  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddress, setEditingAddress] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [tracking, setTracking] = useState<Tracking | null>(null);
  const [orderLoading, setOrderLoading] = useState(false);

  const loadAccount = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = window.localStorage.getItem("rupsha_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const profile = await apiRequest<{
        success: boolean;
        customer: Customer;
      }>("/auth/me");

      setCustomer(profile.customer);
      setProfileName(profile.customer.name);
      setProfilePhone(profile.customer.phone || "");

      const [addressResult, orderResult] = await Promise.all([
        apiRequest<{ success: boolean; addresses: Address[] }>(
          "/auth/addresses"
        ),
        apiRequest<{
          success: boolean;
          orders: Order[];
          pagination: {
            page: number;
            totalPages: number;
            totalOrders: number;
          };
        }>("/orders?page=1&limit=10"),
      ]);

      setAddresses(addressResult.addresses || []);
      setOrders(orderResult.orders || []);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Unable to load your account.";

      if (
        message.toLowerCase().includes("token") ||
        message.toLowerCase().includes("unauthorized") ||
        message.toLowerCase().includes("authentication")
      ) {
        window.localStorage.removeItem("rupsha_token");
        window.localStorage.removeItem("rupsha_customer");
        router.replace("/login");
        return;
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadAccount();
  }, [loadAccount]);

  const showMessage = (message: string) => {
    setNotice(message);
    setError("");
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
        customer: Customer;
      }>("/auth/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: profileName,
          phone: profilePhone,
        }),
      });

      setCustomer((previous) =>
        previous ? { ...previous, ...result.customer } : result.customer
      );

      window.localStorage.setItem(
        "rupsha_customer",
        JSON.stringify(result.customer)
      );

      showMessage(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const openNewAddress = () => {
    setAddressForm({ ...emptyAddress });
    setEditingAddress(null);
    setShowAddressForm(true);
  };

  const openEditAddress = (address: Address) => {
    setAddressForm({
      label: address.label,
      recipientName: address.recipientName,
      phone: address.phone,
      division: address.division,
      district: address.district,
      area: address.area,
      addressLine: address.addressLine,
      postalCode: address.postalCode || "",
      isDefault: address.isDefault,
    });

    setEditingAddress(address._id);
    setShowAddressForm(true);
  };

  const saveAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
        addresses: Address[];
      }>(
        editingAddress
          ? `/auth/addresses/${editingAddress}`
          : "/auth/addresses",
        {
          method: editingAddress ? "PATCH" : "POST",
          body: JSON.stringify(addressForm),
        }
      );

      setAddresses(result.addresses || []);
      setShowAddressForm(false);
      setEditingAddress(null);
      setAddressForm({ ...emptyAddress });
      showMessage(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to save address."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    setSaving(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
        addresses: Address[];
      }>(`/auth/addresses/${id}`, { method: "DELETE" });

      setAddresses(result.addresses || []);
      showMessage(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to delete address."
      );
    } finally {
      setSaving(false);
    }
  };

  const setDefaultAddress = async (id: string) => {
    setSaving(true);

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
        addresses: Address[];
      }>(`/auth/addresses/${id}/default`, { method: "PATCH" });

      setAddresses(result.addresses || []);
      showMessage(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update default address."
      );
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
      }>("/auth/change-password", {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      window.localStorage.removeItem("rupsha_token");
      window.localStorage.removeItem("rupsha_customer");

      window.alert(result.message);
      router.replace("/login");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to change password."
      );
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    setSaving(true);

    try {
      await apiRequest<{ success: boolean }>("/auth/logout", {
        method: "POST",
      });
    } catch {
      // Local logout still proceeds if the API cannot be reached.
    } finally {
      window.localStorage.removeItem("rupsha_token");
      window.localStorage.removeItem("rupsha_customer");
      router.replace("/login");
      router.refresh();
    }
  };

  const openOrder = async (order: Order) => {
    setSelectedOrder(order);
    setTracking(null);
    setOrderLoading(true);
    setError("");

    try {
      const result = await apiRequest<{
        success: boolean;
        tracking: Tracking;
      }>(`/orders/${encodeURIComponent(order.orderNumber)}/tracking`);

      setTracking(result.tracking);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load order tracking."
      );
    } finally {
      setOrderLoading(false);
    }
  };

  const cancelOrder = async (order: Order) => {
    if (order.status !== "pending") return;

    const reason = window.prompt(
      "Please enter a reason for cancelling this order:"
    );

    if (!reason || reason.trim().length < 3) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const result = await apiRequest<{
        success: boolean;
        message: string;
      }>(`/orders/${encodeURIComponent(order.orderNumber)}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() }),
      });

      showMessage(result.message);
      setSelectedOrder(null);
      await loadAccount();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to cancel this order."
      );
    } finally {
      setSaving(false);
    }
  };

  const tabs: {
    id: Tab;
    label: string;
    icon: typeof UserRound;
  }[] = [
    { id: "overview", label: "Overview", icon: UserRound },
    { id: "profile", label: "Personal Information", icon: UserRound },
    { id: "addresses", label: "Address Book", icon: MapPin },
    { id: "orders", label: "My Orders", icon: Package },
    { id: "security", label: "Security", icon: ShieldCheck },
  ];

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        <span className={styles.loader} />
        <p>Preparing your RUPSHA account...</p>
      </main>
    );
  }

  if (!customer) {
    return (
      <main className={styles.loadingPage}>
        <p>{error || "Unable to load your account."}</p>
        <button onClick={() => void loadAccount()}>Try Again</button>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.top}>
        <div className={styles.topIntro}>
          <span className={styles.eyebrow}>THE RUPSHA EXPERIENCE</span>
          <h1>My Account</h1>
          <p>Welcome back, {customer.name}.</p>
        </div>

        <div className={styles.topActions}>
          <button
            className={styles.homeButton}
            onClick={() => router.push("/")}
            type="button"
          >
            <House size={16} strokeWidth={1.7} />
            <span>Home</span>
            <ArrowUpRight className={styles.homeArrow} size={13} />
          </button>

          <button
            className={styles.logout}
            onClick={() => void logout()}
            disabled={saving}
            type="button"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <div className={styles.customerCard}>
            <div className={styles.avatar}>
              {customer.name.charAt(0).toUpperCase()}
            </div>
            <strong>{customer.name}</strong>
            <span>{customer.email}</span>
          </div>

          <nav className={styles.navigation}>
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  type="button"
                  className={
                    activeTab === tab.id ? styles.activeTab : styles.tab
                  }
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedOrder(null);
                    setError("");
                    setNotice("");
                  }}
                >
                  <Icon size={17} strokeWidth={1.6} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className={styles.content}>
          {error && (
            <div className={styles.errorMessage} role="alert">
              {error}
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss"
              >
                <X size={15} />
              </button>
            </div>
          )}

          {notice && (
            <div className={styles.successMessage} role="status">
              <Check size={16} />
              {notice}
            </div>
          )}

          {activeTab === "overview" && (
            <div>
              <div className={styles.sectionHeading}>
                <span className={styles.eyebrow}>YOUR SPACE</span>
                <h2>Account Overview</h2>
                <p>Everything you need, in one place.</p>
              </div>

              <div className={styles.stats}>
                <article className={styles.statCard}>
                  <Package size={20} />
                  <strong>{orders.length}</strong>
                  <span>Recent Orders</span>
                </article>

                <article className={styles.statCard}>
                  <MapPin size={20} />
                  <strong>{addresses.length}</strong>
                  <span>Saved Addresses</span>
                </article>

                <article className={styles.statCard}>
                  <ShieldCheck size={20} />
                  <strong>Active</strong>
                  <span>Account Status</span>
                </article>
              </div>

              <div className={styles.panel}>
                <div className={styles.panelHeading}>
                  <h3>Personal Information</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("profile")}
                  >
                    Edit Profile <Pencil size={13} />
                  </button>
                </div>

                <div className={styles.infoGrid}>
                  <div>
                    <span>Full Name</span>
                    <strong>{customer.name}</strong>
                  </div>
                  <div>
                    <span>Email Address</span>
                    <strong>{customer.email}</strong>
                  </div>
                  <div>
                    <span>Phone Number</span>
                    <strong>{customer.phone || "Not added"}</strong>
                  </div>
                  <div>
                    <span>Member Since</span>
                    <strong>
                      {customer.createdAt
                        ? formatDate(customer.createdAt)
                        : "—"}
                    </strong>
                  </div>
                </div>
              </div>

              <div className={styles.panel}>
                <div className={styles.panelHeading}>
                  <h3>Recent Orders</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                  >
                    View All <Package size={14} />
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className={styles.empty}>
                    You haven't placed an order yet.
                  </p>
                ) : (
                  <div className={styles.orderList}>
                    {orders.slice(0, 3).map((order) => (
                      <button
                        type="button"
                        key={order.orderNumber}
                        className={styles.orderRow}
                        onClick={() => {
                          setActiveTab("orders");
                          void openOrder(order);
                        }}
                      >
                        <div>
                          <strong>{order.orderNumber}</strong>
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                        <div className={styles.orderRight}>
                          <strong>{money(order.total)}</strong>
                          <span className={styles.status}>{order.status}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div>
              <div className={styles.sectionHeading}>
                <span className={styles.eyebrow}>YOUR DETAILS</span>
                <h2>Personal Information</h2>
                <p>Keep your contact details up to date.</p>
              </div>

              <form className={styles.formPanel} onSubmit={saveProfile}>
                <label>
                  Full Name
                  <input
                    value={profileName}
                    onChange={(event) => setProfileName(event.target.value)}
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </label>

                <label>
                  Email Address
                  <input value={customer.email} disabled />
                  <small>Email address cannot be changed here.</small>
                </label>

                <label>
                  Phone Number
                  <input
                    type="tel"
                    value={profilePhone}
                    onChange={(event) => setProfilePhone(event.target.value)}
                    maxLength={20}
                  />
                </label>

                <button
                  className={styles.primaryButton}
                  disabled={saving}
                  type="submit"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          )}

          {activeTab === "addresses" && (
            <div>
              <div className={styles.sectionHeading}>
                <span className={styles.eyebrow}>DELIVERY DETAILS</span>
                <h2>Address Book</h2>
                <p>Manage your saved delivery destinations.</p>
              </div>

              {!showAddressForm && (
                <button
                  className={styles.addButton}
                  onClick={openNewAddress}
                  type="button"
                >
                  <Plus size={16} /> Add New Address
                </button>
              )}

              {showAddressForm && (
                <form className={styles.formPanel} onSubmit={saveAddress}>
                  <div className={styles.panelHeading}>
                    <h3>{editingAddress ? "Edit Address" : "New Address"}</h3>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      aria-label="Close address form"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <div className={styles.formGrid}>
                    <label>
                      Address Label
                      <select
                        value={addressForm.label}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            label: event.target.value,
                          })
                        }
                      >
                        <option>Home</option>
                        <option>Office</option>
                        <option>Other</option>
                      </select>
                    </label>

                    <label>
                      Recipient Name
                      <input
                        required
                        value={addressForm.recipientName}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            recipientName: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Phone Number
                      <input
                        required
                        value={addressForm.phone}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            phone: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Division
                      <input
                        required
                        value={addressForm.division}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            division: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      District
                      <input
                        required
                        value={addressForm.district}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            district: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Area
                      <input
                        required
                        value={addressForm.area}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            area: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label className={styles.fullWidth}>
                      Full Address
                      <textarea
                        required
                        minLength={5}
                        value={addressForm.addressLine}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            addressLine: event.target.value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Postal Code
                      <input
                        value={addressForm.postalCode}
                        onChange={(event) =>
                          setAddressForm({
                            ...addressForm,
                            postalCode: event.target.value,
                          })
                        }
                      />
                    </label>
                  </div>

                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(event) =>
                        setAddressForm({
                          ...addressForm,
                          isDefault: event.target.checked,
                        })
                      }
                    />
                    Set as default delivery address
                  </label>

                  <div className={styles.formActions}>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() => setShowAddressForm(false)}
                    >
                      Cancel
                    </button>

                    <button
                      className={styles.primaryButton}
                      disabled={saving}
                      type="submit"
                    >
                      {saving ? "Saving..." : "Save Address"}
                    </button>
                  </div>
                </form>
              )}

              <div className={styles.addressList}>
                {addresses.length === 0 && !showAddressForm ? (
                  <p className={styles.empty}>
                    No saved addresses yet. Add your first delivery address.
                  </p>
                ) : (
                  addresses.map((address) => (
                    <article
                      key={address._id}
                      className={styles.addressCard}
                    >
                      <div className={styles.addressTop}>
                        <div>
                          <span className={styles.addressLabel}>
                            <MapPin size={14} /> {address.label}
                          </span>
                          {address.isDefault && (
                            <span className={styles.defaultBadge}>
                              Default
                            </span>
                          )}
                        </div>

                        <div className={styles.iconActions}>
                          <button
                            type="button"
                            onClick={() => openEditAddress(address)}
                            aria-label="Edit address"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteAddress(address._id)}
                            aria-label="Delete address"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <strong>{address.recipientName}</strong>
                      <p>{address.phone}</p>
                      <p>
                        {address.addressLine}, {address.area},{" "}
                        {address.district}, {address.division}
                        {address.postalCode
                          ? ` - ${address.postalCode}`
                          : ""}
                      </p>

                      {!address.isDefault && (
                        <button
                          className={styles.textButton}
                          onClick={() => void setDefaultAddress(address._id)}
                          disabled={saving}
                          type="button"
                        >
                          Set as Default
                        </button>
                      )}
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div>
              <div className={styles.sectionHeading}>
                <span className={styles.eyebrow}>YOUR PURCHASES</span>
                <h2>My Orders</h2>
                <p>Review your orders and follow their progress.</p>
              </div>

              {selectedOrder ? (
                <div className={styles.panel}>
                  <button
                    className={styles.textButton}
                    onClick={() => {
                      setSelectedOrder(null);
                      setTracking(null);
                    }}
                    type="button"
                  >
                    ← Back to Orders
                  </button>

                  <div className={styles.panelHeading}>
                    <h3>{selectedOrder.orderNumber}</h3>
                    <span className={styles.status}>
                      {selectedOrder.status}
                    </span>
                  </div>

                  {orderLoading ? (
                    <p className={styles.empty}>Loading tracking...</p>
                  ) : (
                    <>
                      <div className={styles.orderMeta}>
                        <p>
                          <span>Order Date</span>
                          {formatDate(selectedOrder.createdAt)}
                        </p>
                        <p>
                          <span>Payment Method</span>
                          {selectedOrder.paymentMethod.replaceAll("_", " ")}
                        </p>
                        <p>
                          <span>Payment Status</span>
                          {selectedOrder.paymentStatus}
                        </p>
                        <p>
                          <span>Tracking Number</span>
                          {tracking?.trackingNumber || "Not available yet"}
                        </p>
                      </div>

                      <h3 className={styles.subheading}>Order Items</h3>

                      {selectedOrder.items.map((item, index) => (
                        <div
                          key={`${item.productName}-${index}`}
                          className={styles.detailItem}
                        >
                          <div>
                            <strong>{item.productName}</strong>
                            <span>
                              {item.variantName || item.color || "Silk"}
                              {" · "}Qty: {item.quantity}
                            </span>
                          </div>
                          <strong>{money(item.lineTotal)}</strong>
                        </div>
                      ))}

                      <div className={styles.totalList}>
                        <p>
                          <span>Subtotal</span>
                          {money(selectedOrder.subtotal)}
                        </p>
                        <p>
                          <span>Shipping</span>
                          {money(selectedOrder.shippingFee)}
                        </p>
                        <p>
                          <span>Discount</span>
                          -{money(selectedOrder.discountAmount)}
                        </p>
                        <p className={styles.grandTotal}>
                          <span>Total</span>
                          {money(selectedOrder.total)}
                        </p>
                      </div>

                      <h3 className={styles.subheading}>Order Tracking</h3>

                      {tracking?.history?.length ? (
                        <div className={styles.timeline}>
                          {tracking.history.map((entry, index) => (
                            <div
                              key={`${entry.status}-${index}`}
                              className={styles.timelineItem}
                            >
                              <span className={styles.timelineDot} />
                              <div>
                                <strong>{entry.status}</strong>
                                <p>{entry.note}</p>
                                <small>{formatDate(entry.changedAt)}</small>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className={styles.empty}>
                          No tracking updates are available yet.
                        </p>
                      )}

                      {selectedOrder.status === "pending" && (
                        <button
                          className={styles.cancelButton}
                          disabled={saving}
                          onClick={() => void cancelOrder(selectedOrder)}
                          type="button"
                        >
                          Cancel This Order
                        </button>
                      )}
                    </>
                  )}
                </div>
              ) : orders.length === 0 ? (
                <div className={styles.emptyPanel}>
                  <Package size={32} />
                  <h3>No Orders Yet</h3>
                  <p>Your RUPSHA purchases will appear here.</p>
                </div>
              ) : (
                <div className={styles.orderList}>
                  {orders.map((order) => (
                    <article
                      key={order.orderNumber}
                      className={styles.orderCard}
                    >
                      <div className={styles.orderRow}>
                        <div>
                          <strong>{order.orderNumber}</strong>
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                        <span className={styles.status}>{order.status}</span>
                      </div>

                      <div className={styles.orderBottom}>
                        <span>{order.items.length} item(s)</span>
                        <strong>{money(order.total)}</strong>
                      </div>

                      <button
                        className={styles.textButton}
                        onClick={() => void openOrder(order)}
                        type="button"
                      >
                        View Details & Tracking →
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "security" && (
            <div>
              <div className={styles.sectionHeading}>
                <span className={styles.eyebrow}>ACCOUNT PROTECTION</span>
                <h2>Security</h2>
                <p>Keep your RUPSHA account secure.</p>
              </div>

              <form className={styles.formPanel} onSubmit={changePassword}>
                <h3>Change Password</h3>

                <label>
                  Current Password
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />
                </label>

                <label>
                  New Password
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                  <small>Use at least 8 characters.</small>
                </label>

                <button
                  className={styles.primaryButton}
                  disabled={saving}
                  type="submit"
                >
                  {saving ? "Updating..." : "Update Password"}
                </button>
              </form>

              <div className={styles.panel}>
                <h3>Sign Out</h3>
                <p className={styles.muted}>
                  Sign out of your RUPSHA customer account on this device.
                </p>
                <button
                  className={styles.cancelButton}
                  onClick={() => void logout()}
                  disabled={saving}
                  type="button"
                >
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <button
        className={styles.refresh}
        onClick={() => void loadAccount()}
        disabled={loading}
        aria-label="Refresh account information"
        type="button"
      >
        <RefreshCw size={15} />
      </button>
    </main>
  );
}
