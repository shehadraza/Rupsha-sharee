
import { Router, Response, NextFunction } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import mongoose from "mongoose";

import Order from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import Customer from "../models/customer.model.js";
import Product from "../models/product.model.js";
import Coupon from "../models/coupon.model.js";

import authenticateCustomer, {
  AuthRequest
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateCustomer);

const checkoutSchema = z.object({
  addressId: z.string().min(1),
  paymentMethod: z.enum([
    "cod",
    "bkash",
    "nagad",
    "rocket",
    "card",
    "internet_banking",
    "wallet"
  ]),
  couponCode: z.string().trim().max(40).optional(),
  customerNote: z.string().max(500).optional().default("")
});

const createRouteError = (message: string, status: number): Error => {
  const error = new Error(message) as Error & { status: number };
  error.status = status;
  return error;
};

// POST /api/checkout
router.post(
  "/",
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const validation = checkoutSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid checkout information.",
        errors: validation.error.flatten().fieldErrors
      });
      return;
    }

    const customerId = req.customerId;

    if (!customerId) {
      res.status(401).json({
        success: false,
        message: "Authentication required."
      });
      return;
    }

    const {
      addressId,
      paymentMethod,
      couponCode,
      customerNote
    } = validation.data;

    if (!mongoose.isValidObjectId(addressId)) {
      res.status(400).json({
        success: false,
        message: "Invalid shipping address."
      });
      return;
    }

    const shippingFee = Number(process.env.SHIPPING_FEE || 0);

    if (!Number.isFinite(shippingFee) || shippingFee < 0) {
      res.status(500).json({
        success: false,
        message: "Shipping configuration is invalid."
      });
      return;
    }

    const session = await mongoose.startSession();

    try {
      let createdOrder: unknown = null;

      await session.withTransaction(async () => {
        const customer = await Customer.findById(customerId).session(session);

        if (!customer || !customer.isActive) {
          throw createRouteError("Customer account not found.", 404);
        }

        const address = customer.addresses.id(addressId);

        if (!address) {
          throw createRouteError(
            "Selected shipping address was not found.",
            404
          );
        }

        const cart = await Cart.findOne({
          customer: customer._id
        }).session(session);

        if (!cart || cart.items.length === 0) {
          throw createRouteError("Your cart is empty.", 400);
        }

        const orderItems = [];
        let subtotal = 0;

        for (const cartItem of cart.items) {
          const product = await Product.findOne({
            _id: cartItem.product,
            isActive: true
          }).session(session);

          if (!product) {
            throw createRouteError(
              "A product in your cart is no longer available.",
              409
            );
          }

          const quantity = cartItem.quantity;
          const variantSku = cartItem.variantSku || "";

          let variantName = "";
          let color = "";

          if (variantSku) {
            const variant = product.variants.find(
              (item) => item.sku === variantSku
            );

            if (!variant || variant.stock < quantity) {
              throw createRouteError(
                `${product.name} does not have enough stock.`,
                409
              );
            }

            variantName = variant.name;
            color = variant.color;
          } else if (product.stock < quantity) {
            throw createRouteError(
              `${product.name} does not have enough stock.`,
              409
            );
          }

          const stockUpdate = variantSku
            ? await Product.updateOne(
                {
                  _id: product._id,
                  isActive: true,
                  variants: {
                    $elemMatch: {
                      sku: variantSku,
                      stock: { $gte: quantity }
                    }
                  }
                },
                {
                  $inc: {
                    "variants.$[variant].stock": -quantity
                  }
                },
                {
                  session,
                  arrayFilters: [
                    { "variant.sku": variantSku }
                  ]
                }
              )
            : await Product.updateOne(
                {
                  _id: product._id,
                  isActive: true,
                  stock: { $gte: quantity }
                },
                {
                  $inc: {
                    stock: -quantity
                  }
                },
                { session }
              );

          if (stockUpdate.modifiedCount !== 1) {
            throw createRouteError(
              `${product.name} is no longer available in the requested quantity.`,
              409
            );
          }

          const unitPrice = product.price;
          const lineTotal = unitPrice * quantity;

          subtotal += lineTotal;

          orderItems.push({
            product: product._id,
            productName: product.name,
            productSlug: product.slug,
            image: product.images[0] || "",
            variantSku,
            variantName,
            color,
            unitPrice,
            quantity,
            lineTotal
          });
        }

        let discountAmount = 0;
        let appliedCouponCode = "";

        if (couponCode) {
          const normalizedCode = couponCode.toUpperCase();
          const now = new Date();

          const coupon = await Coupon.findOne({
            code: normalizedCode,
            isActive: true,
            startsAt: { $lte: now },
            expiresAt: { $gte: now }
          }).session(session);

          if (!coupon) {
            throw createRouteError(
              "Coupon is invalid, inactive or expired.",
              400
            );
          }

          if (
            coupon.usageLimit > 0 &&
            coupon.usedCount >= coupon.usageLimit
          ) {
            throw createRouteError(
              "This coupon has reached its usage limit.",
              400
            );
          }

          if (subtotal < coupon.minimumOrderAmount) {
            throw createRouteError(
              `Minimum order amount for this coupon is ৳${coupon.minimumOrderAmount}.`,
              400
            );
          }

          if (coupon.discountType === "percentage") {
            if (coupon.discountValue > 100) {
              throw createRouteError(
                "Coupon configuration is invalid.",
                500
              );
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

          const couponFilter: Record<string, unknown> = {
            _id: coupon._id,
            isActive: true,
            startsAt: { $lte: now },
            expiresAt: { $gte: now },
            usedCount: coupon.usedCount
          };

          if (coupon.usageLimit > 0) {
            couponFilter.usageLimit = coupon.usageLimit;
            couponFilter.usedCount = {
              $eq: coupon.usedCount,
              $lt: coupon.usageLimit
            };
          } else {
            couponFilter.usageLimit = 0;
          }

          const couponUpdate = await Coupon.updateOne(
            couponFilter,
            { $inc: { usedCount: 1 } },
            { session }
          );

          if (couponUpdate.modifiedCount !== 1) {
            throw createRouteError(
              "This coupon is no longer available. Please try again.",
              409
            );
          }

          appliedCouponCode = coupon.code;
        }

        const total = Math.max(
          0,
          subtotal + shippingFee - discountAmount
        );

        const orderNumber =
          `RUP-${Date.now()}-${randomBytes(3)
            .toString("hex")
            .toUpperCase()}`;

        const [order] = await Order.create(
          [
            {
              orderNumber,
              customer: customer._id,
              items: orderItems,
              shippingAddress: {
                recipientName: address.recipientName,
                phone: address.phone,
                division: address.division,
                district: address.district,
                area: address.area,
                addressLine: address.addressLine,
                postalCode: address.postalCode || "",
                label: address.label
              },
              subtotal,
              shippingFee,
              discountAmount,
              couponCode: appliedCouponCode,
              total,
              paymentMethod,
              paymentStatus: "pending",
              status: "pending",
              statusHistory: [
                {
                  status: "pending",
                  note: "Order placed by customer."
                }
              ],
              customerNote
            }
          ],
          { session }
        );

        await Cart.deleteOne(
          { _id: cart._id },
          { session }
        );

        createdOrder = order;
      });

      if (!createdOrder) {
        throw createRouteError("Order could not be created.", 500);
      }

      res.status(201).json({
        success: true,
        message: "Your order has been placed successfully.",
        order: createdOrder
      });
    } catch (error) {
      next(error);
    } finally {
      await session.endSession();
    }
  }
);

export default router;
