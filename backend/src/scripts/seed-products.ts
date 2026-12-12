
import "dotenv/config";
import mongoose from "mongoose";
import { existsSync } from "node:fs";
import { basename, resolve } from "node:path";
import connectDatabase from "../config/database";

const categorySlug = "silk-sarees";

const products = [
  {
    name: "Lavender Heritage",
    slug: "lavender-heritage",
    sku: "RUP-SAREE-001",
    description:
      "A graceful lavender saree with an elegant traditional drape, presented in the RUPSHA collection.",
    price: 12900,
    image: "01-lavender-hanger.jpg",
    stock: 5,
    color: "Lavender",
    material: "Silk",
    occasion: ["Festive", "Traditional", "Party"],
  },
  {
    name: "Lavender Grace",
    slug: "lavender-grace",
    sku: "RUP-SAREE-002",
    description:
      "A refined lavender saree with a timeless silhouette and graceful detailing.",
    price: 13500,
    image: "01-lavender-back.jpg",
    stock: 5,
    color: "Lavender",
    material: "Silk",
    occasion: ["Festive", "Traditional"],
  },
  {
    name: "Rose Pink Kanjivaram",
    slug: "rose-pink-kanjivaram",
    sku: "RUP-SAREE-003",
    description:
      "A beautiful rose pink Kanjivaram saree for celebrations and special occasions.",
    price: 18900,
    image: "01-rose-pink-kanjivaram.jpg",
    stock: 5,
    color: "Rose Pink",
    material: "Kanjivaram Silk",
    occasion: ["Wedding", "Bridal", "Festive"],
  },
  {
    name: "Emerald Cotton Silk",
    slug: "emerald-cotton-silk",
    sku: "RUP-SAREE-004",
    description:
      "An elegant green cotton silk saree with a sophisticated traditional appearance.",
    price: 11500,
    image: "03-green-cotton-silk.jpg",
    stock: 5,
    color: "Emerald Green",
    material: "Cotton Silk",
    occasion: ["Daily Wear", "Traditional", "Festive"],
  },
  {
    name: "Green Orange Heritage",
    slug: "green-orange-heritage",
    sku: "RUP-SAREE-005",
    description:
      "A distinctive green and orange saree inspired by traditional South Asian styling.",
    price: 14500,
    image: "03-green-orange-hanger.jpg",
    stock: 5,
    color: "Green and Orange",
    material: "Silk",
    occasion: ["Traditional", "Wedding", "Festive"],
  },
  {
    name: "Crimson Gold Kanjeevaram",
    slug: "crimson-gold-kanjeevaram",
    sku: "RUP-SAREE-006",
    description:
      "A rich red and gold Kanjeevaram saree made for grand celebrations and memorable occasions.",
    price: 19500,
    image: "04-red-gold-kanjeevaram.jpg",
    stock: 5,
    color: "Crimson Red and Gold",
    material: "Kanjeevaram Silk",
    occasion: ["Bridal", "Wedding", "Festive"],
  },
  {
    name: "Royal Purple Kanjivaram",
    slug: "royal-purple-kanjivaram",
    sku: "RUP-SAREE-007",
    description:
      "A royal purple Kanjivaram saree with a rich traditional look.",
    price: 17900,
    image: "05-purple-kanjivaram.png",
    stock: 5,
    color: "Royal Purple",
    material: "Kanjivaram Silk",
    occasion: ["Wedding", "Festive", "Traditional"],
  },
  {
    name: "Red Gold Heritage",
    slug: "red-gold-heritage",
    sku: "RUP-SAREE-008",
    description:
      "A classic red and gold saree with an elegant heritage-inspired appearance.",
    price: 16900,
    image: "05-red-gold-hanger.jpg",
    stock: 5,
    color: "Red and Gold",
    material: "Silk",
    occasion: ["Wedding", "Traditional", "Festive"],
  },
  {
    name: "Midnight Black",
    slug: "midnight-black",
    sku: "RUP-SAREE-009",
    description:
      "A striking black and red saree that brings together a bold colour combination and timeless elegance.",
    price: 14900,
    image: "06-black-red-hanger.jpg",
    stock: 5,
    color: "Black and Red",
    material: "Silk",
    occasion: ["Party", "Evening", "Festive"],
  },
  {
    name: "Golden Beige Tissue",
    slug: "golden-beige-tissue",
    sku: "RUP-SAREE-010",
    description:
      "A sophisticated golden beige tissue saree with a delicate festive appearance.",
    price: 15900,
    image: "06-golden-beige-tissue.jpg",
    stock: 5,
    color: "Golden Beige",
    material: "Tissue Silk",
    occasion: ["Wedding", "Party", "Festive"],
  },
];

const seedProducts = async (): Promise<void> => {
  const railDirectory = resolve(
    process.cwd(),
    "../frontend/public/images/rail"
  );

  const cutoutDirectory = resolve(
    process.cwd(),
    "../frontend/public/images/rail-cutouts"
  );

  for (const product of products) {
    const imagePath = resolve(railDirectory, product.image);

    if (!existsSync(imagePath)) {
      throw new Error(
        `Rail image not found: ${product.image}. Check the filename inside public/images/rail.`
      );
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
        image: "/images/rail/01-lavender-hanger.jpg",
        isActive: true,
        sortOrder: 1,
        updatedAt: now,
      },
      $setOnInsert: {
        createdAt: now,
      },
    },
    { upsert: true }
  );

  const category = await categories.findOne({ slug: categorySlug });

  if (!category) {
    throw new Error("Could not create or find the Silk Sarees category.");
  }

  for (const product of products) {
    const mainImage = `/images/rail/${product.image}`;

    const cutoutFilename = `${basename(
      product.image,
      product.image.substring(product.image.lastIndexOf("."))
    )}.png`;

    const cutoutPath = resolve(cutoutDirectory, cutoutFilename);

    const images = [mainImage];

    if (existsSync(cutoutPath)) {
      images.push(`/images/rail-cutouts/${cutoutFilename}`);
    }

    const productData = {
      name: product.name,
      slug: product.slug,
      description: product.description,
      shortDescription: product.description,
      category: category._id,
      price: product.price,
      compareAtPrice: 0,
      images,
      colors: [product.color],
      variants: [
        {
          name: "Standard",
          color: product.color,
          sku: product.sku,
          stock: product.stock,
        },
      ],
      stock: product.stock,
      material: product.material,
      fabric: product.material,
      occasion: product.occasion,
      isActive: true,
      isFeatured: true,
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

    process.stdout.write(
      `Saved: ${product.name} | BDT ${product.price.toLocaleString("en-BD")}\n`
    );
  }

  const totalProducts = await productCollection.countDocuments({
    category: category._id,
    isActive: true,
  });

  process.stdout.write("\nRUPSHA saree catalogue seeded successfully.\n");
  process.stdout.write(`Active products in Silk Sarees: ${totalProducts}\n`);
};

seedProducts()
  .catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    process.stderr.write(`Seed failed: ${message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
