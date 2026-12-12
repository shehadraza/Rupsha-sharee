
import "dotenv/config";

import mongoose from "mongoose";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

import connectDatabase from "../config/database.js";

const categorySlug = "bridal-collection";

const bridalProducts = [
  {
    sku: "RUP-BRIDAL-001",
    name: "The Royal Heritage",
    slug: "rupsha-bridal-the-royal-heritage",
    price: 125000,
    image: "bridal-01.jpg",
    description:
      "A timeless bridal saree inspired by traditional royal craftsmanship.",
    shortDescription: "Traditional luxury bridal saree."
  },
  {
    sku: "RUP-BRIDAL-002",
    name: "Pearl of Eternity",
    slug: "rupsha-bridal-pearl-of-eternity",
    price: 150000,
    image: "bridal-02.jpg",
    description:
      "An elegant bridal creation with a refined pearl-inspired finish.",
    shortDescription: "Pearl-inspired bridal elegance."
  },
  {
    sku: "RUP-BRIDAL-003",
    name: "The Crimson Vow",
    slug: "rupsha-bridal-the-crimson-vow",
    price: 175000,
    image: "bridal-03.jpg",
    description:
      "A statement wedding saree designed around a rich traditional look.",
    shortDescription: "Classic crimson wedding saree."
  },
  {
    sku: "RUP-BRIDAL-004",
    name: "Golden Promise",
    slug: "rupsha-bridal-golden-promise",
    price: 200000,
    image: "bridal-04.jpg",
    description:
      "A luxurious bridal saree with an elaborate golden-inspired design.",
    shortDescription: "Golden embroidered bridal saree."
  },
  {
    sku: "RUP-BRIDAL-005",
    name: "The Bridal Muse",
    slug: "rupsha-bridal-the-bridal-muse",
    price: 225000,
    image: "bridal-05.jpg",
    description:
      "A graceful designer bridal saree created for unforgettable occasions.",
    shortDescription: "Luxury designer bridal wear."
  },
  {
    sku: "RUP-BRIDAL-006",
    name: "A Royal Affair",
    slug: "rupsha-bridal-a-royal-affair",
    price: 250000,
    image: "bridal-06.jpg",
    description:
      "A heritage-inspired bridal saree with a regal and timeless character.",
    shortDescription: "Heritage-inspired bridal saree."
  },
  {
    sku: "RUP-BRIDAL-007",
    name: "The Golden Hour",
    slug: "rupsha-bridal-the-golden-hour",
    price: 140000,
    image: "bridal-07.jpg",
    description:
      "A festive luxury saree with a warm golden-inspired appearance.",
    shortDescription: "Festive luxury saree."
  },
  {
    sku: "RUP-BRIDAL-008",
    name: "Regal Dreams",
    slug: "rupsha-bridal-regal-dreams",
    price: 275000,
    image: "bridal-08.jpg",
    description:
      "A distinctive designer bridal saree with a rich royal aesthetic.",
    shortDescription: "Regal designer bridal saree."
  },
  {
    sku: "RUP-BRIDAL-009",
    name: "The Ivory Promise",
    slug: "rupsha-bridal-the-ivory-promise",
    price: 190000,
    image: "bridal-09.jpg",
    description:
      "A contemporary bridal creation with a soft and sophisticated look.",
    shortDescription: "Contemporary luxury bridal wear."
  },
  {
    sku: "RUP-BRIDAL-010",
    name: "Emerald Empress",
    slug: "rupsha-bridal-emerald-empress",
    price: 300000,
    image: "bridal-10.jpg",
    description:
      "A statement bridal saree designed for a bold and memorable appearance.",
    shortDescription: "Statement luxury bridal saree."
  }
];

const seedBridalProducts = async (): Promise<void> => {
  const imageDirectory = resolve(
    process.cwd(),
    "../frontend/public/images/bridal-collection"
  );

  for (const product of bridalProducts) {
    const imagePath = resolve(imageDirectory, product.image);

    if (!existsSync(imagePath)) {
      throw new Error(`Missing bridal image: ${imagePath}`);
    }
  }

  await connectDatabase();

  const database = mongoose.connection.db;

  if (!database) {
    throw new Error("MongoDB database connection is not available.");
  }

  const categories = database.collection("categories");
  const products = database.collection("products");

  const now = new Date();

  await categories.updateOne(
    { slug: categorySlug },
    {
      $set: {
        name: "Bridal Collection",
        slug: categorySlug,
        description: "Exclusive luxury bridal sarees by RUPSHA.",
        image: "/images/bridal-collection/bridal-01.jpg",
        isActive: true,
        updatedAt: now
      },
      $setOnInsert: {
        createdAt: now
      }
    },
    { upsert: true }
  );

  const category = await categories.findOne({
    slug: categorySlug
  });

  if (!category) {
    throw new Error("Could not create or find Bridal Collection category.");
  }

  for (const product of bridalProducts) {
    const imagePath = `/images/bridal-collection/${product.image}`;

    await products.updateOne(
      { sku: product.sku },
      {
        $set: {
          name: product.name,
          slug: product.slug,
          description: product.description,
          shortDescription: product.shortDescription,
          category: category._id,
          price: product.price,
          images: [imagePath],
          colors: [],
          variants: [
            {
              name: "Standard",
              color: "Default",
              sku: product.sku,
              stock: 5
            }
          ],
          stock: 5,
          material: "Premium Bridal Silk",
          occasion: ["Wedding", "Bridal"],
          isActive: true,
          isFeatured: true,
          isNewArrival: false,
          updatedAt: now
        },
        $setOnInsert: {
          sku: product.sku,
          createdAt: now
        }
      },
      { upsert: true }
    );
  }

  process.stdout.write(
    `Successfully seeded ${bridalProducts.length} RUPSHA Bridal products.\n`
  );

  await mongoose.disconnect();
};

seedBridalProducts().catch((error: unknown) => {
  const message =
    error instanceof Error
      ? error.message
      : "Bridal product seeding failed.";

  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});
