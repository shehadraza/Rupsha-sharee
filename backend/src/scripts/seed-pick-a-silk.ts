
import "dotenv/config";
import mongoose from "mongoose";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import connectDatabase from "../config/database";

const categorySlug = "silk-sarees";

const products = [
  {
    name: "The Bridal Muse",
    slug: "the-bridal-muse",
    sku: "RUP-PICK-001",
    price: 18900,
    image: "01-bridal-muse.png",
    color: "Bridal Red",
    material: "Banarasi Silk",
    description:
      "A graceful bridal silk saree from the RUPSHA signature collection.",
    occasion: ["Bridal", "Wedding", "Festive"],
  },
  {
    name: "Royal Banarasi",
    slug: "royal-banarasi",
    sku: "RUP-PICK-002",
    price: 16500,
    image: "02-royal-banarasi.png",
    color: "Royal Maroon",
    material: "Banarasi Silk",
    description:
      "A timeless Banarasi saree with an elegant traditional character.",
    occasion: ["Wedding", "Traditional", "Festive"],
  },
  {
    name: "The Ivory Grace",
    slug: "the-ivory-grace",
    sku: "RUP-PICK-003",
    price: 12500,
    image: "03-ivory-grace.png",
    color: "Ivory",
    material: "Silk",
    description:
      "An understated ivory silk saree with timeless elegance.",
    occasion: ["Party", "Traditional", "Festive"],
  },
  {
    name: "Crimson Elegance",
    slug: "crimson-elegance",
    sku: "RUP-PICK-004",
    price: 14900,
    image: "04-crimson-elegance.png",
    color: "Crimson Red",
    material: "Silk",
    description:
      "A rich crimson silk saree for celebrations and special occasions.",
    occasion: ["Wedding", "Festive", "Party"],
  },
  {
    name: "Midnight Heritage",
    slug: "midnight-heritage",
    sku: "RUP-PICK-005",
    price: 13900,
    image: "05-midnight-heritage.png",
    color: "Midnight",
    material: "Silk",
    description:
      "A sophisticated dark silk saree inspired by traditional heritage.",
    occasion: ["Evening", "Party", "Festive"],
  },
  {
    name: "Golden Heirloom",
    slug: "golden-heirloom",
    sku: "RUP-PICK-006",
    price: 17500,
    image: "06-golden-heirloom.png",
    color: "Antique Gold",
    material: "Silk",
    description:
      "A classic golden silk saree for memorable celebrations.",
    occasion: ["Wedding", "Traditional", "Festive"],
  },
];

async function seedPickASilk(): Promise<void> {
  const imageDirectory = resolve(
    process.cwd(),
    "../frontend/public/images/pick-a-silk-transparent"
  );

  for (const product of products) {
    const imagePath = resolve(imageDirectory, product.image);

    if (!existsSync(imagePath)) {
      throw new Error(`Image not found: ${product.image}`);
    }
  }

  await connectDatabase();

  const categories = mongoose.connection.collection("categories");
  const productCollection = mongoose.connection.collection("products");

  const now = new Date();

  await categories.updateOne(
    { slug: categorySlug },
    {
      $set: {
        name: "Silk Sarees",
        description: "Exclusive luxury saree collection by RUPSHA.",
        isActive: true,
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
        sortOrder: 1,
      },
    },
    { upsert: true }
  );

  const category = await categories.findOne({ slug: categorySlug });

  if (!category) {
    throw new Error("Silk Sarees category could not be found.");
  }

  for (const product of products) {
    const image = `/images/pick-a-silk-transparent/${product.image}`;

    const productData = {
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: product.description,
      category: category._id,
      price: product.price,
      compareAtPrice: 0,
      images: [image],
      colors: [product.color],
      variants: [
        {
          name: "Standard",
          color: product.color,
          sku: product.sku,
          stock: 5,
        },
      ],
      stock: 5,
      material: product.material,
      occasion: product.occasion,
      isActive: true,
      isFeatured: false,
      isNewArrival: false,
      updatedAt: new Date(),
    };

    await productCollection.updateOne(
      { sku: product.sku },
      {
        $set: productData,
        $setOnInsert: {
          sku: product.sku,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );

    process.stdout.write(`Restored: ${product.name}\n`);
  }

  process.stdout.write(
    "\nPick a Silk restoration completed. Six products are active.\n"
  );
}

seedPickASilk()
  .catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    process.stderr.write(`Pick a Silk seed failed: ${message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
