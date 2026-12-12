
import mongoose, { Document, Schema } from "mongoose";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export type PaymentMethod =
  | "cod"
  | "bkash"
  | "nagad"
  | "rocket"
  | "card"
  | "internet_banking"
  | "wallet";

export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

interface IOrderItem {
  product: mongoose.Types.ObjectId;
  productName: string;
  productSlug: string;
  image: string;
  variantSku: string;
  variantName: string;
  color: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface IShippingAddress {
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode: string;
  label: string;
}

interface IStatusHistory {
  status: OrderStatus;
  note: string;
  changedAt: Date;
}

export interface IOrder extends Document {
  orderNumber: string;
  customer: mongoose.Types.ObjectId;
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  couponCode: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId: string;
  status: OrderStatus;
  statusHistory: IStatusHistory[];
  customerNote: string;
  cancelReason: string;
  trackingNumber: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },
    productName: {
      type: String,
      required: true,
      trim: true
    },
    productSlug: {
      type: String,
      required: true
    },
    image: {
      type: String,
      default: ""
    },
    variantSku: {
      type: String,
      default: ""
    },
    variantName: {
      type: String,
      default: ""
    },
    color: {
      type: String,
      default: ""
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0
    }
  },
  { _id: false }
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    recipientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    division: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    postalCode: { type: String, default: "" },
    label: { type: String, default: "Home" }
  },
  { _id: false }
);

const statusHistorySchema = new Schema<IStatusHistory>(
  {
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "returned"
      ],
      required: true
    },
    note: {
      type: String,
      default: ""
    },
    changedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items: IOrderItem[]) => items.length > 0,
        message: "An order must contain at least one item."
      }
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: true
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    shippingFee: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    discountAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    couponCode: {
      type: String,
      default: "",
      trim: true
    },
    total: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMethod: {
      type: String,
      enum: [
        "cod",
        "bkash",
        "nagad",
        "rocket",
        "card",
        "internet_banking",
        "wallet"
      ],
      required: true
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },
    transactionId: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "returned"
      ],
      default: "pending"
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: []
    },
    customerNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500
    },
    cancelReason: {
      type: String,
      default: ""
    },
    trackingNumber: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

const Order = mongoose.model<IOrder>("Order", orderSchema);

export default Order;
