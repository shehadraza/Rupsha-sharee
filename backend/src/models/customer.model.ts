
import mongoose, { Document, Schema } from "mongoose";

interface ICustomerAddress {
  label: string;
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  addressLine: string;
  postalCode?: string;
  isDefault: boolean;
}

export interface ICustomer extends Document {
  name: string;
  email: string;
  phone?: string;
  password: string;
  isActive: boolean;
  addresses: mongoose.Types.DocumentArray<ICustomerAddress>;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<ICustomerAddress>(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20
    },
    division: {
      type: String,
      required: true,
      trim: true
    },
    district: {
      type: String,
      required: true,
      trim: true
    },
    area: {
      type: String,
      required: true,
      trim: true
    },
    addressLine: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250
    },
    postalCode: {
      type: String,
      trim: true,
      default: ""
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: false
  }
);

const customerSchema = new Schema<ICustomer>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      trim: true,
      default: ""
    },
    password: {
      type: String,
      required: true,
      select: false
    },
    isActive: {
      type: Boolean,
      default: true
    },
    addresses: {
      type: [addressSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

const Customer = mongoose.model<ICustomer>(
  "Customer",
  customerSchema
);

export default Customer;
