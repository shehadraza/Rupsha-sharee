
import { Router, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { z } from "zod";

import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import authenticateCustomer, {
  AuthRequest
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateCustomer);

const createRouteError = (message: string, status: number): Error => {
  const error = new Error(message) as Error & { status: number };
  error.status = status;
  return error;
};

const cancellationSchema = z.object({
  reason: z.string().trim().min(3).max(300)
});

// GET /api/orders
// Customer order history
router.get(
  "/",
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const customerId = req.customerId;

      if (!customerId) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(
        50,
        Math.max(1, Number(req.query.limit) || 10)
      );

      const [orders, totalOrders] = await Promise.all([
        Order.find({ customer: customerId })
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .select(
            "orderNumber items subtotal shippingFee discountAmount total paymentMethod paymentStatus status createdAt"
          )
          .lean(),

        Order.countDocuments({ customer: customerId })
      ]);

      res.status(200).json({
        success: true,
        orders,
        pagination: {
          page,
          limit,
          totalOrders,
          totalPages: Math.ceil(totalOrders / limit)
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/orders/:orderNumber/tracking
router.get(
  "/:orderNumber/tracking",
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const customerId = req.customerId;

      if (!customerId) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const order = await Order.findOne({
        orderNumber: req.params.orderNumber,
        customer: customerId
      }).select(
        "orderNumber status trackingNumber statusHistory createdAt updatedAt"
      );

      if (!order) {
        res.status(404).json({
          success: false,
          message: "Order not found."
        });
        return;
      }

      res.status(200).json({
        success: true,
        tracking: {
          orderNumber: order.orderNumber,
          currentStatus: order.status,
          trackingNumber: order.trackingNumber,
          history: order.statusHistory,
          orderDate: order.createdAt,
          lastUpdated: order.updatedAt
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/orders/:orderNumber
// Order details
router.get(
  "/:orderNumber",
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const customerId = req.customerId;

      if (!customerId) {
        res.status(401).json({
          success: false,
          message: "Authentication required."
        });
        return;
      }

      const order = await Order.findOne({
        orderNumber: req.params.orderNumber,
        customer: customerId
      }).lean();

      if (!order) {
        res.status(404).json({
          success: false,
          message: "Order not found."
        });
        return;
      }

      res.status(200).json({
        success: true,
        order
      });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/orders/:orderNumber/cancel
router.patch(
  "/:orderNumber/cancel",
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const validation = cancellationSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid cancellation reason.",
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

    const session = await mongoose.startSession();

    try {
      let cancelledOrder: unknown = null;

      await session.withTransaction(async () => {
        const order = await Order.findOne({
          orderNumber: req.params.orderNumber,
          customer: customerId
        }).session(session);

        if (!order) {
          throw createRouteError("Order not found.", 404);
        }

        if (order.status !== "pending") {
          throw createRouteError(
            "Only pending orders can be cancelled by the customer.",
            400
          );
        }

        // Restore the reserved stock for every order item.
        for (const item of order.items) {
          if (item.variantSku) {
            const result = await Product.updateOne(
              {
                _id: item.product,
                variants: {
                  $elemMatch: {
                    sku: item.variantSku
                  }
                }
              },
              {
                $inc: {
                  "variants.$[variant].stock": item.quantity
                }
              },
              {
                session,
                arrayFilters: [
                  { "variant.sku": item.variantSku }
                ]
              }
            );

            if (result.modifiedCount !== 1) {
              throw createRouteError(
                "Product variant inventory could not be restored. Please contact customer support.",
                409
              );
            }
          } else {
            const result = await Product.updateOne(
              { _id: item.product },
              {
                $inc: {
                  stock: item.quantity
                }
              },
              { session }
            );

            if (result.modifiedCount !== 1) {
              throw createRouteError(
                "Product inventory could not be restored. Please contact customer support.",
                409
              );
            }
          }
        }

        order.status = "cancelled";
        order.cancelReason = validation.data.reason;

        order.statusHistory.push({
          status: "cancelled",
          note: `Cancelled by customer: ${validation.data.reason}`,
          changedAt: new Date()
        });

        await order.save({ session });

        cancelledOrder = order;
      });

      res.status(200).json({
        success: true,
        message: "Your order has been cancelled successfully.",
        order: cancelledOrder
      });
    } catch (error) {
      next(error);
    } finally {
      await session.endSession();
    }
  }
);

export default router;
