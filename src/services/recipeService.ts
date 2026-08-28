import { createClient } from "@/lib/supabase/server";
import { getInventory } from "./inventoryService";
import { normalizeIngredient } from "./ingredientService";
import { findSimilarIngredients } from "./ingredientVectorService";
import {
  matchIngredient,
  sumInventoryQuantity,
  type SimilarLookup,
  type SimilarRow,
} from "@/lib/ingredients/ingredientMatching";

const MAYBE_SCORE_MULTIPLIER = 0.85;

const RECIPE_SELECT = "*, recipe_ingredients (*)";

function getQuantityRatio(required: number, available: number) {
  if (required <= 0) {
    return 1;
  }

  return Math.min(available / required, 1);
}

function cachedSimilarLookup(): SimilarLookup {
  const cache = new Map<string, Promise<SimilarRow[] | null>>();

  return (recipeIngredient: string) => {
    const key = normalizeIngredient(recipeIngredient);
    const existing = cache.get(key);
    if (existing) {
      return existing;
    }

    const pending = findSimilarIngredients(recipeIngredient)
      .then((rows) => (rows ?? []) as SimilarRow[])
      .catch((error) => {
        console.error("findSimilarIngredients failed:", error);
        return [] as SimilarRow[];
      });

    cache.set(key, pending);
    return pending;
  };
}

export async function getRecipes() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .order("name");

  if (error) {
    console.error(error);
    return [];
  }

  return data ?? [];
}

export async function getRecipe(name: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .eq("name", name);

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

export async function getRecipeById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recipes")
    .select(RECIPE_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

export async function getRecipeMatches() {
  const inventory = await getInventory();
  const recipes = await getRecipes();
  const similarLookup = cachedSimilarLookup();

  const matches = await Promise.all(
    recipes.map(async (recipe) => {
      const ingredients = recipe.recipe_ingredients ?? [];

      const matched: typeof ingredients = [];
      const maybe: typeof ingredients = [];
      const missing: typeof ingredients = [];

      let totalScore = 0;

      for (const ingredient of ingredients) {
        const match = await matchIngredient(
          ingredient.ingredient_name,
          inventory,
          ingredient.quantity,
          similarLookup
        );

        const available = sumInventoryQuantity(
          match.inventoryItems,
          inventory
        );

        const quantityRatio = getQuantityRatio(
          ingredient.quantity,
          available
        );

        if (match.type === "exact") {
          totalScore += quantityRatio;
          matched.push({ ...ingredient, availableQuantity: available });
        } else if (match.type === "maybe") {
          totalScore += quantityRatio * MAYBE_SCORE_MULTIPLIER;
          maybe.push({ ...ingredient, availableQuantity: available });
        } else {
          totalScore += quantityRatio;
          missing.push({ ...ingredient, availableQuantity: available });
        }
      }

      const score =
        ingredients.length > 0 ? totalScore / ingredients.length : 0;

      return {
        ...recipe,
        matched,
        maybe,
        missing,
        score,
      };
    })
  );

  return matches.sort((a, b) => b.score - a.score);
}
