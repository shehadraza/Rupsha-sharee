
import { Router, Response } from "express";
import { z } from "zod";
import mongoose from "mongoose";

import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";
import authenticateCustomer, {
  AuthRequest
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateCustomer);

const addItemSchema = z.object({
  productId: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(99).default(1),
  variantSku: z.string().trim().optional().default("")
});

const updateQuantitySchema = z.object({
  quantity: z.coerce.number().int().min(1).max(99)
});

const getCustomerId = (req: AuthRequest): string =>
  req.customerId as string;

// Get customer's cart
router.get(
  "/",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const customerId = getCustomerId(req);

      const cart = await Cart.findOne({
        customer: customerId
      }).lean();

      if (!cart) {
        res.status(200).json({
          success: true,
          cart: {
            items: [],
            subtotal: 0,
            totalItems: 0
          }
        });
        return;
      }

      const items = await Promise.all(
        cart.items.map(async (item) => {
          const product = await Product.findById(item.product)
            .select(
              "name slug price images stock isActive variants"
            )
            .lean();

          if (!product) {
            return {
              itemId: String(item._id),
              product: null,
              quantity: item.quantity,
              available: false,
              message: "Product is no longer available."
            };
          }

          const variant = item.variantSku
            ? product.variants.find(
                (entry) => entry.sku === item.variantSku
              )
            : null;

          const availableStock = item.variantSku
            ? variant?.stock ?? 0
            : product.stock;

          const available =
            product.isActive &&
            (!item.variantSku || Boolean(variant)) &&
            availableStock >= item.quantity;

          return {
            itemId: String(item._id),
            product: {
              _id: product._id,
              name: product.name,
              slug: product.slug,
              price: product.price,
              images: product.images,
              stock: availableStock
            },
            variant: variant
              ? {
                  name: variant.name,
                  color: variant.color,
                  sku: variant.sku
                }
              : null,
            quantity: item.quantity,
            unitPrice: product.price,
            lineTotal: product.price * item.quantity,
            available
          };
        })
      );

      const subtotal = items.reduce((total, item) => {
        if (!item.product || !item.available) {
          return total;
        }

        return total + item.product.price * item.quantity;
      }, 0);

      const totalItems = items.reduce(
        (total, item) => total + item.quantity,
        0
      );

      res.status(200).json({
        success: true,
        cart: {
          items,
          subtotal,
          totalItems
        }
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve cart."
      });
    }
  }
);

// Add a product to cart
router.post(
  "/items",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const validation = addItemSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid cart item.",
          errors: validation.error.issues
        });
        return;
      }

      const { productId, quantity, variantSku } = validation.data;

      if (!mongoose.isValidObjectId(productId)) {
        res.status(400).json({
          success: false,
          message: "Invalid product ID."
        });
        return;
      }

      const product = await Product.findOne({
        _id: productId,
        isActive: true
      });

      if (!product) {
        res.status(404).json({
          success: false,
          message: "Product not found."
        });
        return;
      }

      let availableStock = product.stock;

      if (product.variants.length > 0) {
        const selectedVariant = product.variants.find(
          (variant) => variant.sku === variantSku
        );

        if (!selectedVariant) {
          res.status(400).json({
            success: false,
            message: "Please select a valid product variant."
          });
          return;
        }

        availableStock = selectedVariant.stock;
      } else if (variantSku) {
        res.status(400).json({
          success: false,
          message: "This product does not have selectable variants."
        });
        return;
      }

      if (availableStock < quantity) {
        res.status(400).json({
          success: false,
          message: "Requested quantity is not available."
        });
        return;
      }

      const customerId = getCustomerId(req);

      let cart = await Cart.findOne({
        customer: customerId
      });

      if (!cart) {
        cart = new Cart({
          customer: customerId,
          items: []
        });
      }

      const existingItem = cart.items.find(
        (item) =>
          item.product.toString() === productId &&
          item.variantSku === variantSku
      );

      if (existingItem) {
        const updatedQuantity = existingItem.quantity + quantity;

        if (updatedQuantity > availableStock) {
          res.status(400).json({
            success: false,
            message: "Requested quantity exceeds available stock."
          });
          return;
        }

        existingItem.quantity = updatedQuantity;
      } else {
        cart.items.push({
          product: product._id,
          variantSku,
          quantity
        });
      }

      await cart.save();

      res.status(200).json({
        success: true,
        message: "Product added to cart.",
        cart
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to add product to cart."
      });
    }
  }
);

// Update cart item quantity
router.patch(
  "/items/:itemId",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const validation = updateQuantitySchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid quantity.",
          errors: validation.error.issues
        });
        return;
      }

      const { quantity } = validation.data;
      const { itemId } = req.params;

      if (!mongoose.isValidObjectId(itemId)) {
        res.status(400).json({
          success: false,
          message: "Invalid cart item ID."
        });
        return;
      }

      const cart = await Cart.findOne({
        customer: getCustomerId(req)
      });

      if (!cart) {
        res.status(404).json({
          success: false,
          message: "Cart not found."
        });
        return;
      }

      const item = cart.items.find(
        (entry) => entry._id.toString() === itemId
      );

      if (!item) {
        res.status(404).json({
          success: false,
          message: "Cart item not found."
        });
        return;
      }

      const product = await Product.findOne({
        _id: item.product,
        isActive: true
      });

      if (!product) {
        res.status(404).json({
          success: false,
          message: "Product is no longer available."
        });
        return;
      }

      const variant = item.variantSku
        ? product.variants.find(
            (entry) => entry.sku === item.variantSku
          )
        : null;

      const availableStock = item.variantSku
        ? variant?.stock ?? 0
        : product.stock;

      if (
        (item.variantSku && !variant) ||
        quantity > availableStock
      ) {
        res.status(400).json({
          success: false,
          message: "Requested quantity is not available."
        });
        return;
      }

      item.quantity = quantity;

      await cart.save();

      res.status(200).json({
        success: true,
        message: "Cart quantity updated.",
        cart
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to update cart."
      });
    }
  }
);

// Remove one item from cart
router.delete(
  "/items/:itemId",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { itemId } = req.params;

      if (!mongoose.isValidObjectId(itemId)) {
        res.status(400).json({
          success: false,
          message: "Invalid cart item ID."
        });
        return;
      }

      const cart = await Cart.findOne({
        customer: getCustomerId(req)
      });

      if (!cart) {
        res.status(404).json({
          success: false,
          message: "Cart not found."
        });
        return;
      }

      const itemIndex = cart.items.findIndex(
        (item) => item._id.toString() === itemId
      );

      if (itemIndex === -1) {
        res.status(404).json({
          success: false,
          message: "Cart item not found."
        });
        return;
      }

      cart.items.splice(itemIndex, 1);

      await cart.save();

      res.status(200).json({
        success: true,
        message: "Product removed from cart."
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to remove cart item."
      });
    }
  }
);

// Clear customer's cart
router.delete(
  "/",
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      await Cart.findOneAndUpdate(
        { customer: getCustomerId(req) },
        { $set: { items: [] } }
      );

      res.status(200).json({
        success: true,
        message: "Cart cleared."
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to clear cart."
      });
    }
  }
);

export default router;
