
import { Router, Request, Response } from "express";

import Category from "../models/category.model.js";

const router = Router();

// Get all active categories
router.get(
  "/",
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const categories = await Category.find({
        isActive: true
      })
        .select("name slug description image")
        .sort({ sortOrder: 1, name: 1 })
        .lean();

      res.status(200).json({
        success: true,
        count: categories.length,
        categories
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve categories."
      });
    }
  }
);

// Get one category by slug
router.get(
  "/:slug",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const category = await Category.findOne({
        slug: req.params.slug,
        isActive: true
      })
        .select("name slug description image")
        .lean();

      if (!category) {
        res.status(404).json({
          success: false,
          message: "Category not found."
        });
        return;
      }

      res.status(200).json({
        success: true,
        category
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve category."
      });
    }
  }
);

export default router;
