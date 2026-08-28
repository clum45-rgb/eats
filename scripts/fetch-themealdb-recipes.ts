/**
 * One-off snapshot: fetch ~50 TheMealDB recipes into data/recipes.json.
 *
 * Run:
 *   npx tsx scripts/fetch-themealdb-recipes.ts
 */

import { writeFile } from "node:fs/promises";
import path from "node:path";

const API = "https://www.themealdb.com/api/json/v1/1";

const CATEGORY_TARGETS: { category: string; count: number }[] = [
  { category: "Breakfast", count: 8 },
  { category: "Chicken", count: 10 },
  { category: "Vegetarian", count: 8 },
  { category: "Seafood", count: 6 },
  { category: "Pasta", count: 6 },
  { category: "Beef", count: 6 },
  { category: "Side", count: 4 },
  { category: "Pork", count: 2 },
];

type MealSummary = { idMeal: string; strMeal: string };
type MealDetail = {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string | null;
  [key: string]: string | null;
};

type SeedIngredient = {
  ingredient_name: string;
  quantity: number;
  unit: string;
};

type SeedRecipe = {
  name: string;
  description: string;
  instructions: string;
  image_url: string | null;
  ingredients: SeedIngredient[];
};

const NAME_MAP: Record<string, string> = {
  "egg plants": "eggplant",
  eggplant: "eggplant",
  aubergine: "eggplant",
  egg: "eggs",
  "free-range egg": "eggs",
  "free range egg": "eggs",
  "large egg": "eggs",
  tomato: "tomatoes",
  "cherry tomato": "tomatoes",
  "plum tomato": "tomatoes",
  "roma tomato": "tomatoes",
  "grape tomato": "tomatoes",
  "bell pepper": "bell pepper",
  "red pepper": "bell pepper",
  "green pepper": "bell pepper",
  "yellow pepper": "bell pepper",
  "pepper": "black pepper",
  "plain flour": "flour",
  "all-purpose flour": "flour",
  "all purpose flour": "flour",
  "self-raising flour": "flour",
  "unsalted butter": "butter",
  "salted butter": "butter",
  "olive oil": "olive oil",
  "vegetable oil": "vegetable oil",
  "parmesan cheese": "parmesan cheese",
  parmesan: "parmesan cheese",
  "cheddar cheese": "cheddar cheese",
  cheddar: "cheddar cheese",
  mozzarella: "mozzarella cheese",
  "mozzarella cheese": "mozzarella cheese",
  "garlic clove": "garlic",
  "garlic cloves": "garlic",
  "spring onion": "green onions",
  "spring onions": "green onions",
  scallion: "green onions",
  scallions: "green onions",
  "green onion": "green onions",
  "baby spinach": "spinach",
  "spinach leaves": "spinach",
  "full fat milk": "milk",
  "whole milk": "milk",
  "semi-skimmed milk": "milk",
  "double cream": "cream",
  "heavy cream": "cream",
  "whipping cream": "cream",
};

const PREFIX =
  /^(fresh|dried|frozen|large|medium|small|chopped|minced|sliced|diced|grated|ground|whole|raw|cooked|boneless|skinless|organic|ripe|lean)\s+/i;

function roundQty(n: number): number {
  return Math.round(n * 100) / 100;
}

function normalizeUnit(raw: string): string {
  const first = raw
    .toLowerCase()
    .replace(/[^a-z]/g, " ")
    .trim()
    .split(/\s+/)[0];

  if (!first) return "count";

  const map: Record<string, string> = {
    tbs: "tbsp",
    tbsp: "tbsp",
    tablespoon: "tbsp",
    tablespoons: "tbsp",
    tsp: "tsp",
    teaspoon: "tsp",
    teaspoons: "tsp",
    cup: "cup",
    cups: "cup",
    g: "g",
    gram: "g",
    grams: "g",
    kg: "kg",
    ml: "ml",
    l: "L",
    litre: "L",
    liter: "L",
    oz: "oz",
    ounce: "oz",
    ounces: "oz",
    lb: "lb",
    pound: "lb",
    clove: "count",
    cloves: "count",
    pinch: "pinch",
    handful: "count",
    bunch: "bunch",
    can: "can",
    tin: "can",
    slice: "count",
    slices: "count",
    stick: "count",
    sticks: "count",
    fillet: "count",
    fillets: "count",
    breast: "count",
    breasts: "count",
    piece: "count",
    pieces: "count",
    to: "count",
  };

  return map[first] ?? (first.length <= 4 ? first : "count");
}

function parseMeasure(measure: string): { quantity: number; unit: string } {
  const m = measure.trim().toLowerCase().replace(/,/g, " ");
  if (!m) return { quantity: 1, unit: "count" };

  const mixed = m.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)\s*(.*)$/);
  if (mixed) {
    const qty = Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3]);
    return { quantity: roundQty(qty), unit: normalizeUnit(mixed[4] ?? "") };
  }

  const frac = m.match(/^(\d+)\s*\/\s*(\d+)\s*(.*)$/);
  if (frac) {
    return {
      quantity: roundQty(Number(frac[1]) / Number(frac[2])),
      unit: normalizeUnit(frac[3] ?? ""),
    };
  }

  const glued = m.match(/^(\d+(?:\.\d+)?)(g|kg|ml|l|oz)\b(.*)$/i);
  if (glued) {
    return {
      quantity: Number(glued[1]),
      unit: normalizeUnit(`${glued[2]} ${glued[3] ?? ""}`),
    };
  }

  const range = m.match(/^(\d+(?:\.\d+)?)\s*-\s*\d+/);
  if (range) {
    const rest = m.replace(/^[\d.\s-]+/, "");
    return { quantity: Number(range[1]), unit: normalizeUnit(rest) };
  }

  const num = m.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (num) {
    return { quantity: Number(num[1]), unit: normalizeUnit(num[2] ?? "") };
  }

  return { quantity: 1, unit: normalizeUnit(m) };
}

function normalizeIngredientName(name: string): string {
  let n = name.toLowerCase().trim();
  n = n.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
  while (PREFIX.test(n)) {
    n = n.replace(PREFIX, "").trim();
  }
  return NAME_MAP[n] ?? n;
}

function mealIngredients(meal: MealDetail): SeedIngredient[] {
  const items: SeedIngredient[] = [];

  for (let i = 1; i <= 20; i++) {
    const rawName = meal[`strIngredient${i}`]?.trim();
    if (!rawName) continue;

    const { quantity, unit } = parseMeasure(meal[`strMeasure${i}`] ?? "");
    items.push({
      ingredient_name: normalizeIngredientName(rawName),
      quantity: quantity > 0 ? quantity : 1,
      unit,
    });
  }

  return items;
}

function mealDescription(meal: MealDetail): string {
  const bits = [meal.strArea, meal.strCategory].filter(Boolean);
  const prefix = bits.length ? `${bits.join(" ")} dish.` : "";
  const firstLine =
    meal.strInstructions
      ?.split(/\r?\n/)
      .map((line) => line.trim())
      .find(Boolean)
      ?.slice(0, 180) ?? "";
  return [prefix, firstLine].filter(Boolean).join(" ");
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

async function main() {
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const recipes: SeedRecipe[] = [];

  for (const { category, count } of CATEGORY_TARGETS) {
    const filter = await fetchJson<{ meals: MealSummary[] | null }>(
      `${API}/filter.php?c=${encodeURIComponent(category)}`
    );
    const summaries = filter.meals ?? [];
    let added = 0;

    for (const summary of summaries) {
      if (added >= count) break;
      if (seenIds.has(summary.idMeal)) continue;

      const lookup = await fetchJson<{ meals: MealDetail[] | null }>(
        `${API}/lookup.php?i=${summary.idMeal}`
      );
      const meal = lookup.meals?.[0];
      if (!meal) continue;

      const ingredients = mealIngredients(meal);
      const name = meal.strMeal.trim();
      const instructions = (meal.strInstructions ?? "").trim();
      if (!name || ingredients.length < 3 || instructions.length < 80) continue;
      if (seenNames.has(name.toLowerCase())) continue;

      seenIds.add(meal.idMeal);
      seenNames.add(name.toLowerCase());
      recipes.push({
        name,
        description: mealDescription(meal),
        instructions,
        image_url: meal.strMealThumb,
        ingredients,
      });
      added += 1;
      console.log(`[${recipes.length}] ${category}: ${name}`);
    }
  }

  const outPath = path.join(process.cwd(), "data", "recipes.json");
  const payload = {
    source: "TheMealDB",
    sourceUrl: "https://www.themealdb.com/api.php",
    fetchedAt: new Date().toISOString(),
    recipes,
  };

  await writeFile(outPath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`Wrote ${recipes.length} recipes to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
