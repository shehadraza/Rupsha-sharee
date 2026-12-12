
import { Router, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";

import Order from "../models/order.model.js";
import authenticateCustomer, {
  AuthRequest
} from "../middleware/auth.middleware.js";

const router = Router();

const onlinePaymentMethods = [
  "bkash",
  "nagad",
  "rocket",
  "card",
  "internet_banking",
  "wallet"
];

async function findCustomerOrder(
  req: AuthRequest,
  res: Response
) {
  const customerId = req.customerId;

  const orderNumber =
    typeof req.body?.orderNumber === "string"
      ? req.body.orderNumber.trim()
      : "";

  if (!customerId) {
    res.status(401).json({
      success: false,
      message: "Authentication required."
    });
    return null;
  }

  if (!orderNumber) {
    res.status(400).json({
      success: false,
      message: "Order number is required."
    });
    return null;
  }

  const order = await Order.findOne({
    orderNumber,
    customer: customerId
  });

  if (!order) {
    res.status(404).json({
      success: false,
      message: "Order not found."
    });
    return null;
  }

  if (!onlinePaymentMethods.includes(order.paymentMethod)) {
    res.status(400).json({
      success: false,
      message: "This order does not support demo online payment."
    });
    return null;
  }

  if (
    order.status !== "pending" ||
    !["pending", "failed"].includes(order.paymentStatus)
  ) {
    res.status(409).json({
      success: false,
      message: "This order cannot be processed for payment."
    });
    return null;
  }

  return order;
}

// POST /api/payments/demo/confirm
// Demo only: no real payment is processed.
router.post(
  "/demo/confirm",
  authenticateCustomer,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const order = await findCustomerOrder(req, res);

      if (!order) return;

      order.paymentStatus = "paid";
      order.transactionId = `RUPSHA-DEMO-${randomUUID()}`;
      order.status = "confirmed";

      order.statusHistory.push({
        status: "confirmed",
        note: "Demo payment simulated successfully. No real transaction was made.",
        changedAt: new Date()
      });

      await order.save();

      res.status(200).json({
        success: true,
        demo: true,
        message: "Demo payment successful. No real money was charged.",
        order: {
          orderNumber: order.orderNumber,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          transactionId: order.transactionId,
          status: order.status,
          total: order.total
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/payments/demo/fail
// Demo only: marks the payment as failed.
// The customer can retry payment for the same order.
router.post(
  "/demo/fail",
  authenticateCustomer,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const order = await findCustomerOrder(req, res);

      if (!order) return;

      order.paymentStatus = "failed";
      order.transactionId = "";

      await order.save();

      res.status(200).json({
        success: true,
        demo: true,
        message: "Demo payment failed. You can try again.",
        order: {
          orderNumber: order.orderNumber,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          status: order.status,
          total: order.total
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
