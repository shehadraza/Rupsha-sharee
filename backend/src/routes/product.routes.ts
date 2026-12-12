
import { Router, Request, Response } from "express";
import { z } from "zod";
import mongoose from "mongoose";

import Product from "../models/product.model.js";
import Category from "../models/category.model.js";

const router = Router();

const productQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum([
    "newest",
    "oldest",
    "price-low",
    "price-high"
  ]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12)
});

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getSortOption = (sort: string): string => {
  switch (sort) {
    case "oldest":
      return "createdAt";
    case "price-low":
      return "price";
    case "price-high":
      return "-price";
    default:
      return "-createdAt";
  }
};

// Get all products with search, filters and pagination
router.get(
  "/",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const validation = productQuerySchema.safeParse(req.query);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid product filters.",
          errors: validation.error.issues
        });
        return;
      }

      const {
        q,
        category,
        minPrice,
        maxPrice,
        sort,
        page,
        limit
      } = validation.data;

      if (
        minPrice !== undefined &&
        maxPrice !== undefined &&
        minPrice > maxPrice
      ) {
        res.status(400).json({
          success: false,
          message: "Minimum price cannot exceed maximum price."
        });
        return;
      }

      const filter: Record<string, any> = {
  isActive: true
};
      if (q) {
        const searchPattern = new RegExp(escapeRegex(q), "i");

        filter.$or = [
          { name: searchPattern },
          { description: searchPattern }
        ];
      }

      if (category) {
        const categoryDocument = await Category.findOne({
          slug: category,
          isActive: true
        }).select("_id");

        if (!categoryDocument) {
          res.status(200).json({
            success: true,
            products: [],
            pagination: {
              page,
              limit,
              totalProducts: 0,
              totalPages: 0
            }
          });
          return;
        }

        filter.category = categoryDocument._id;
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        const priceFilter: {
          $gte?: number;
          $lte?: number;
        } = {};

        if (minPrice !== undefined) {
          priceFilter.$gte = minPrice;
        }

        if (maxPrice !== undefined) {
          priceFilter.$lte = maxPrice;
        }

        filter.price = priceFilter;
      }

      const skip = (page - 1) * limit;

      const [products, totalProducts] = await Promise.all([
        Product.find(filter)
          .select("-__v")
          .populate("category", "name slug")
          .sort(getSortOption(sort))
          .skip(skip)
          .limit(limit)
          .lean(),

        Product.countDocuments(filter)
      ]);

      res.status(200).json({
        success: true,
        products,
        pagination: {
          page,
          limit,
          totalProducts,
          totalPages: Math.ceil(totalProducts / limit)
        }
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve products."
      });
    }
  }
);

// Get featured products
router.get(
  "/featured",
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const products = await Product.find({
        isActive: true,
        isFeatured: true
      })
        .select("-__v")
        .populate("category", "name slug")
        .sort("-createdAt")
        .limit(12)
        .lean();

      res.status(200).json({
        success: true,
        count: products.length,
        products
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve featured products."
      });
    }
  }
);

// Get new arrivals
router.get(
  "/new-arrivals",
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const products = await Product.find({
        isActive: true,
        isNewArrival: true
      })
        .select("-__v")
        .populate("category", "name slug")
        .sort("-createdAt")
        .limit(12)
        .lean();

      res.status(200).json({
        success: true,
        count: products.length,
        products
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve new arrivals."
      });
    }
  }
);

// Get one product by slug
router.get(
  "/:slug",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const product = await Product.findOne({
        slug: req.params.slug,
        isActive: true
      })
        .select("-__v")
        .populate("category", "name slug")
        .lean();

      if (!product) {
        res.status(404).json({
          success: false,
          message: "Product not found."
        });
        return;
      }

      res.status(200).json({
        success: true,
        product
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Unable to retrieve product."
      });
    }
  }
);

export default router;
