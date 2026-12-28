import { Category, type Prisma } from "@prisma/client";

export const tilOilPacks = [1, 2, 5, 15].map((kg) => ({
  name: `White Til Oil, ${kg} kg`,
  slug: `til-oil-${kg}-kg`,
  category: Category.MUSTARD_OIL,
  unit: `${kg} kg`,
  weight: kg * 1000,
  price: kg * 499,
  description: "Made from 100% white sesame seeds (safed til) for everyday cooking and traditional recipes. The image illustrates the product; packaging varies by pack size.",
  ingredients: "Oil from 100% white sesame seeds. Contains sesame.",
  imageUrl: `/product/white-til-oil-${kg}-kg.webp`,
})) satisfies Prisma.ProductCreateManyInput[];
