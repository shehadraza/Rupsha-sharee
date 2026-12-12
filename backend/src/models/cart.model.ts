
import mongoose, { Document, Schema } from "mongoose";

interface ICartItem {
  product: mongoose.Types.ObjectId;
  variantSku: string;
  quantity: number;
}

export interface ICart extends Document {
  customer: mongoose.Types.ObjectId;
  items: mongoose.Types.DocumentArray<ICartItem>;
  createdAt: Date;
  updatedAt: Date;
}

const cartItemSchema = new Schema<ICartItem>({
  product: {
    type: Schema.Types.ObjectId,
    ref: "Product",
    required: true
  },
  variantSku: {
    type: String,
    default: "",
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  }
});

const cartSchema = new Schema<ICart>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      unique: true
    },
    items: {
      type: [cartItemSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

const Cart = mongoose.model<ICart>("Cart", cartSchema);

export default Cart;
