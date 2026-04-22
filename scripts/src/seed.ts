import {
  db,
  categoriesTable,
  productsTable,
} from "@workspace/db";

async function main() {
  console.log("Clearing existing data...");
  await db.delete(productsTable);
  await db.delete(categoriesTable);

  console.log("Seeding categories...");
  const cats = await db
    .insert(categoriesTable)
    .values([
      {
        slug: "lighting",
        name: "Lighting",
        description: "Sculptural lamps and warm ambient lights.",
        imageUrl:
          "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80",
      },
      {
        slug: "ceramics",
        name: "Ceramics",
        description: "Hand-thrown vessels, vases, and tableware.",
        imageUrl:
          "https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=1200&q=80",
      },
      {
        slug: "textiles",
        name: "Textiles",
        description: "Linen throws, cushions, and woven rugs.",
        imageUrl:
          "https://images.unsplash.com/photo-1616627451515-d35a8d05a1cb?auto=format&fit=crop&w=1200&q=80",
      },
      {
        slug: "furniture",
        name: "Furniture",
        description: "Small furniture made by independent makers.",
        imageUrl:
          "https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80",
      },
      {
        slug: "decor",
        name: "Decor",
        description: "Quiet objects with weight and intention.",
        imageUrl:
          "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
      },
    ])
    .returning();

  const bySlug = (s: string) => cats.find((c) => c.slug === s)!;

  console.log("Seeding products...");
  const products = [
    {
      slug: "linden-table-lamp",
      name: "Linden Table Lamp",
      description:
        "A tall, slender table lamp turned from solid ash with a warm linen shade. Lights a room without shouting about it. Hand-finished in Portland, Oregon.",
      price: "248.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("lighting").id,
      rating: "4.80",
      reviewCount: 124,
      stockCount: 18,
      isFeatured: true,
      isNew: false,
      isBestSeller: true,
      tags: ["lighting", "wood", "ash"],
    },
    {
      slug: "halo-paper-pendant",
      name: "Halo Paper Pendant",
      description:
        "Hand-folded washi paper pendant that diffuses light into a soft glow. Ships flat, opens like a flower.",
      price: "168.00",
      compareAtPrice: "210.00",
      images: [
        "https://images.unsplash.com/photo-1524634126442-357e0eac3c14?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("lighting").id,
      rating: "4.60",
      reviewCount: 67,
      stockCount: 12,
      isFeatured: true,
      isNew: true,
      isBestSeller: false,
      tags: ["lighting", "paper", "japanese"],
    },
    {
      slug: "ember-stoneware-mug",
      name: "Ember Stoneware Mug",
      description:
        "Wheel-thrown stoneware mug glazed in a deep terracotta. Holds 12oz and feels right in the hand.",
      price: "38.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("ceramics").id,
      rating: "4.90",
      reviewCount: 312,
      stockCount: 64,
      isFeatured: true,
      isNew: false,
      isBestSeller: true,
      tags: ["ceramics", "mug", "stoneware"],
    },
    {
      slug: "ridge-serving-bowl",
      name: "Ridge Serving Bowl",
      description:
        "Generous shallow bowl with a hand-cut rim. Pairs salads, ramen, or a single bunch of figs equally well.",
      price: "92.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("ceramics").id,
      rating: "4.70",
      reviewCount: 45,
      stockCount: 22,
      isFeatured: false,
      isNew: true,
      isBestSeller: false,
      tags: ["ceramics", "bowl"],
    },
    {
      slug: "reed-vase",
      name: "Reed Vase",
      description:
        "Tall, narrow vase for a single stem. Matte unglazed exterior, gloss interior. 14 inches.",
      price: "84.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("ceramics").id,
      rating: "4.50",
      reviewCount: 28,
      stockCount: 9,
      isFeatured: false,
      isNew: false,
      isBestSeller: false,
      tags: ["ceramics", "vase"],
    },
    {
      slug: "moss-linen-throw",
      name: "Moss Linen Throw",
      description:
        "Heavy-weight French linen throw, washed soft. Mossy green that gets better with every wash.",
      price: "188.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1616627451515-d35a8d05a1cb?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("textiles").id,
      rating: "4.85",
      reviewCount: 96,
      stockCount: 30,
      isFeatured: true,
      isNew: false,
      isBestSeller: true,
      tags: ["textiles", "linen", "throw"],
    },
    {
      slug: "wheat-cushion-cover",
      name: "Wheat Cushion Cover",
      description:
        "Naturally dyed cotton cushion cover, 20x20. Hidden zip, made in Jaipur.",
      price: "62.00",
      compareAtPrice: "82.00",
      images: [
        "https://images.unsplash.com/photo-1588046130717-0eb0c9a3ba15?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("textiles").id,
      rating: "4.40",
      reviewCount: 51,
      stockCount: 40,
      isFeatured: false,
      isNew: true,
      isBestSeller: false,
      tags: ["textiles", "cushion", "cotton"],
    },
    {
      slug: "atlas-wool-rug",
      name: "Atlas Wool Rug",
      description:
        "Hand-knotted wool rug with subtle terracotta stripes on natural undyed ground. 5x8.",
      price: "1240.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1600210492493-0946911123ea?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("textiles").id,
      rating: "4.95",
      reviewCount: 18,
      stockCount: 4,
      isFeatured: true,
      isNew: false,
      isBestSeller: false,
      tags: ["textiles", "rug", "wool"],
    },
    {
      slug: "oak-low-stool",
      name: "Oak Low Stool",
      description:
        "Solid white oak stool with hand-cut joinery, oil finished. Holds a stack of books or a single body comfortably.",
      price: "420.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("furniture").id,
      rating: "4.75",
      reviewCount: 39,
      stockCount: 8,
      isFeatured: true,
      isNew: false,
      isBestSeller: true,
      tags: ["furniture", "oak", "wood"],
    },
    {
      slug: "tide-side-table",
      name: "Tide Side Table",
      description:
        "Travertine top on a slim brushed brass base. The kind of side table you build a room around.",
      price: "680.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("furniture").id,
      rating: "4.60",
      reviewCount: 22,
      stockCount: 6,
      isFeatured: false,
      isNew: true,
      isBestSeller: false,
      tags: ["furniture", "travertine", "brass"],
    },
    {
      slug: "field-mirror",
      name: "Field Mirror",
      description:
        "Wall-leaning oval mirror in solid walnut. Tall enough to dress in front of, soft enough to disappear.",
      price: "540.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("decor").id,
      rating: "4.80",
      reviewCount: 73,
      stockCount: 5,
      isFeatured: true,
      isNew: false,
      isBestSeller: true,
      tags: ["decor", "mirror", "walnut"],
    },
    {
      slug: "smoke-incense-holder",
      name: "Smoke Incense Holder",
      description:
        "Cast bronze incense holder with patina that deepens over time. Includes ten sticks of cedar incense.",
      price: "78.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1602874801006-2bd4a47cc20d?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("decor").id,
      rating: "4.70",
      reviewCount: 84,
      stockCount: 27,
      isFeatured: false,
      isNew: true,
      isBestSeller: false,
      tags: ["decor", "bronze", "incense"],
    },
    {
      slug: "quill-taper-candles",
      name: "Quill Taper Candles (Set of 6)",
      description:
        "Hand-dipped beeswax tapers in oat. Twelve hours of slow, honeyed light per candle.",
      price: "32.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1602810316693-3667c854239a?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("decor").id,
      rating: "4.65",
      reviewCount: 142,
      stockCount: 80,
      isFeatured: true,
      isNew: false,
      isBestSeller: true,
      tags: ["decor", "candles", "beeswax"],
    },
    {
      slug: "harbor-floor-lamp",
      name: "Harbor Floor Lamp",
      description:
        "Sculptural floor lamp with a tilting brushed steel head. Throws light exactly where you point it.",
      price: "520.00",
      compareAtPrice: null,
      images: [
        "https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?auto=format&fit=crop&w=1200&q=80",
      ],
      categoryId: bySlug("lighting").id,
      rating: "4.55",
      reviewCount: 31,
      stockCount: 11,
      isFeatured: false,
      isNew: true,
      isBestSeller: false,
      tags: ["lighting", "floor lamp", "steel"],
    },
  ];

  await db.insert(productsTable).values(products);
  console.log(`Seeded ${products.length} products across ${cats.length} categories.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
