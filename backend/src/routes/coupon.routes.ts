
import { Router, Response, NextFunction } from "express";
import { z } from "zod";

import Coupon from "../models/coupon.model.js";
import Cart from "../models/cart.model.js";
import Product from "../models/product.model.js";
import authenticateCustomer, {
  AuthRequest
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateCustomer);

const couponSchema = z.object({
  code: z.string().trim().min(1).max(40)
});

// POST /api/coupons/validate
router.post(
  "/validate",
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const validation = couponSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid coupon code."
      });
      return;
    }

    try {
      const customerId = req.customerId;

      if (!customerId) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const code = validation.data.code.toUpperCase();

      const coupon = await Coupon.findOne({
        code,
        isActive: true
      });

      if (!coupon) {
        res.status(404).json({
          success: false,
          message: "This coupon code is invalid or inactive."
        });
        return;
      }

      const now = new Date();

      if (now < coupon.startsAt || now > coupon.expiresAt) {
        res.status(400).json({
          success: false,
          message: "This coupon is not currently available."
        });
        return;
      }

      if (
        coupon.usageLimit > 0 &&
        coupon.usedCount >= coupon.usageLimit
      ) {
        res.status(400).json({
          success: false,
          message: "This coupon has reached its usage limit."
        });
        return;
      }

      const cart = await Cart.findOne({
        customer: customerId
      }).lean();

      if (!cart || cart.items.length === 0) {
        res.status(400).json({
          success: false,
          message: "Your cart is empty."
        });
        return;
      }

      let subtotal = 0;

      for (const item of cart.items) {
        const product = await Product.findOne({
          _id: item.product,
          isActive: true
        }).select("price");

        if (!product) {
          res.status(409).json({
            success: false,
            message: "A product in your cart is no longer available."
          });
          return;
        }

        subtotal += product.price * item.quantity;
      }

      if (subtotal < coupon.minimumOrderAmount) {
        res.status(400).json({
          success: false,
          message: `Minimum order amount is ৳${coupon.minimumOrderAmount}.`,
          minimumOrderAmount: coupon.minimumOrderAmount,
          subtotal
        });
        return;
      }

      let discountAmount = 0;

      if (coupon.discountType === "percentage") {
        if (coupon.discountValue > 100) {
          res.status(500).json({
            success: false,
            message: "Coupon configuration is invalid."
          });
          return;
        }

        discountAmount =
          (subtotal * coupon.discountValue) / 100;

        if (coupon.maximumDiscount > 0) {
          discountAmount = Math.min(
            discountAmount,
            coupon.maximumDiscount
          );
        }
      } else {
        discountAmount = coupon.discountValue;
      }

      discountAmount = Math.min(
        Math.round(discountAmount * 100) / 100,
        subtotal
      );

      const shippingFee = Number(
        process.env.SHIPPING_FEE || 0
      );

      if (!Number.isFinite(shippingFee) || shippingFee < 0) {
        res.status(500).json({
          success: false,
          message: "Shipping configuration is invalid."
        });
        return;
      }

      const total = subtotal + shippingFee - discountAmount;

      res.status(200).json({
        success: true,
        message: "Coupon applied successfully.",
        coupon: {
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue
        },
        calculation: {
          subtotal,
          shippingFee,
          discountAmount,
          total
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
