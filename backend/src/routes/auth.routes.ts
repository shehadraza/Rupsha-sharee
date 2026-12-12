
import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import Customer from "../models/customer.model.js";
import authenticateCustomer, {
  AuthRequest
} from "../middleware/auth.middleware.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(20).optional(),
  password: z.string().min(8).max(72)
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(20).optional()
}).refine(
  (data) => data.name !== undefined || data.phone !== undefined,
  { message: "Provide at least one field to update." }
);

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(72)
});

const addressSchema = z.object({
  label: z.string().trim().min(2).max(30),
  recipientName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(5).max(20),
  division: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  area: z.string().trim().min(2).max(100),
  addressLine: z.string().trim().min(5).max(250),
  postalCode: z.string().trim().max(15).optional(),
  isDefault: z.boolean().optional()
});

const updateAddressSchema = addressSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "Provide at least one field to update." }
);

const createToken = (customerId: string): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is missing.");
  }

  return jwt.sign(
    { userId: customerId },
    secret,
    { expiresIn: "7d" }
  );
};

// Customer registration
router.post(
  "/register",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = registerSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Please check your registration details.",
          errors: validation.error.issues
        });
        return;
      }

      const { name, email, phone, password } = validation.data;
      const normalizedEmail = email.toLowerCase();

      const existingCustomer = await Customer.findOne({
        email: normalizedEmail
      });

      if (existingCustomer) {
        res.status(409).json({
          success: false,
          message: "An account with this email already exists."
        });
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const customer = await Customer.create({
        name,
        email: normalizedEmail,
        phone,
        password: hashedPassword
      });

      const token = createToken(customer.id);

      res.status(201).json({
        success: true,
        message: "Account created successfully.",
        token,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone
        }
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        res.status(409).json({
          success: false,
          message: "An account with this email already exists."
        });
        return;
      }

      res.status(500).json({
        success: false,
        message: "Unable to create your account."
      });
    }
  }
);

// Customer login
router.post(
  "/login",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = loginSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Please enter a valid email and password."
        });
        return;
      }

      const { email, password } = validation.data;

      const customer = await Customer.findOne({
        email: email.toLowerCase()
      }).select("+password");

      if (!customer || !customer.isActive) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password."
        });
        return;
      }

      const passwordMatches = await bcrypt.compare(
        password,
        customer.password
      );

      if (!passwordMatches) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password."
        });
        return;
      }

      const token = createToken(customer.id);

      res.status(200).json({
        success: true,
        message: "Login successful.",
        token,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone
        }
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to log in."
      });
    }
  }
);

// Get customer profile
router.get(
  "/me",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const customer = await Customer.findById(req.customerId);

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      res.status(200).json({
        success: true,
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          createdAt: customer.createdAt
        }
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve customer profile."
      });
    }
  }
);

// Update customer profile
router.patch(
  "/me",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const validation = profileSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid profile information.",
          errors: validation.error.issues
        });
        return;
      }

      const customer = await Customer.findByIdAndUpdate(
        req.customerId,
        { $set: validation.data },
        { new: true, runValidators: true }
      );

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "Profile updated successfully.",
        customer: {
          id: customer.id,
          name: customer.name,
          email: customer.email,
          phone: customer.phone
        }
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to update profile."
      });
    }
  }
);

// Change password
router.patch(
  "/change-password",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const validation = changePasswordSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Please provide valid password details.",
          errors: validation.error.issues
        });
        return;
      }

      const { currentPassword, newPassword } = validation.data;

      if (currentPassword === newPassword) {
        res.status(400).json({
          success: false,
          message: "New password must be different."
        });
        return;
      }

      const customer = await Customer.findById(req.customerId)
        .select("+password");

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      const passwordMatches = await bcrypt.compare(
        currentPassword,
        customer.password
      );

      if (!passwordMatches) {
        res.status(400).json({
          success: false,
          message: "Current password is incorrect."
        });
        return;
      }

      customer.password = await bcrypt.hash(newPassword, 12);
      await customer.save();

      res.status(200).json({
        success: true,
        message: "Password changed successfully. Please log in again."
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to change password."
      });
    }
  }
);

// Get saved addresses
router.get(
  "/addresses",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const customer = await Customer.findById(req.customerId);

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      res.status(200).json({
        success: true,
        addresses: customer.addresses
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve saved addresses."
      });
    }
  }
);

// Add a saved address
router.post(
  "/addresses",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const validation = addressSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid address information.",
          errors: validation.error.issues
        });
        return;
      }

      const customer = await Customer.findById(req.customerId);

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      const shouldBeDefault =
        validation.data.isDefault === true ||
        customer.addresses.length === 0;

      if (shouldBeDefault) {
        customer.addresses.forEach((address) => {
          address.isDefault = false;
        });
      }

      const { isDefault, ...addressDetails } = validation.data;

      customer.addresses.push({
        ...addressDetails,
        postalCode: addressDetails.postalCode || "",
        isDefault: shouldBeDefault
      });

      await customer.save();

      res.status(201).json({
        success: true,
        message: "Address saved successfully.",
        addresses: customer.addresses
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to save address."
      });
    }
  }
);

// Update a saved address
router.patch(
  "/addresses/:addressId",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const validation = updateAddressSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid address information.",
          errors: validation.error.issues
        });
        return;
      }

      const customer = await Customer.findById(req.customerId);

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      const address = customer.addresses.find(
        (item) => item._id.toString() === req.params.addressId
      );

      if (!address) {
        res.status(404).json({
          success: false,
          message: "Address not found."
        });
        return;
      }

      if (validation.data.isDefault === true) {
        customer.addresses.forEach((item) => {
          item.isDefault = false;
        });
      }

      Object.assign(address, validation.data);
      await customer.save();

      res.status(200).json({
        success: true,
        message: "Address updated successfully.",
        addresses: customer.addresses
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to update address."
      });
    }
  }
);

// Set an address as default
router.patch(
  "/addresses/:addressId/default",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const customer = await Customer.findById(req.customerId);

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      const address = customer.addresses.find(
        (item) => item._id.toString() === req.params.addressId
      );

      if (!address) {
        res.status(404).json({
          success: false,
          message: "Address not found."
        });
        return;
      }

      customer.addresses.forEach((item) => {
        item.isDefault = item._id.toString() === req.params.addressId;
      });

      await customer.save();

      res.status(200).json({
        success: true,
        message: "Default address updated successfully.",
        addresses: customer.addresses
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to set default address."
      });
    }
  }
);

// Delete a saved address
router.delete(
  "/addresses/:addressId",
  authenticateCustomer,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const customer = await Customer.findById(req.customerId);

      if (!customer || !customer.isActive) {
        res.status(404).json({
          success: false,
          message: "Customer account not found."
        });
        return;
      }

      const addressIndex = customer.addresses.findIndex(
        (item) => item._id.toString() === req.params.addressId
      );

      if (addressIndex === -1) {
        res.status(404).json({
          success: false,
          message: "Address not found."
        });
        return;
      }

      const wasDefault = customer.addresses[addressIndex].isDefault;

      customer.addresses.splice(addressIndex, 1);

      if (wasDefault && customer.addresses.length > 0) {
        customer.addresses[0].isDefault = true;
      }

      await customer.save();

      res.status(200).json({
        success: true,
        message: "Address deleted successfully.",
        addresses: customer.addresses
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to delete address."
      });
    }
  }
);

// Logout
router.post(
  "/logout",
  authenticateCustomer,
  (_req: AuthRequest, res: Response): void => {
    res.status(200).json({
      success: true,
      message: "Logout successful. Please clear the saved token on your device."
    });
  }
);

export default router;
