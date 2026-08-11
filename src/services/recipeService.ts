import { createClient } from "@/lib/supabase/server";
import { getInventory } from "./inventoryService";
import {
  matchIngredient,
  sumInventoryQuantity,
} from "@/lib/ingredients/ingredientMatching";

const MAYBE_SCORE_MULTIPLIER = 0.85;

function getQuantityRatio(required: number, available: number) {
  if (required <= 0) {
    return 1;
  }

  return Math.min(available / required, 1);
}

// get all recipes
export async function getRecipes() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recipes")
    .select("*, recipe_ingredients (*)");

  if (error) {
    console.error(error);
    return [];
  }

  return data ?? [];
}

// get a recipe by name
export async function getRecipe(name: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("recipes")
    .select("*, recipe_ingredients (*)")
    .eq("name", name);

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

// ---- MATCHING RECIPES ----
export async function getRecipeMatches() {
  const inventory = await getInventory();
  const recipes = await getRecipes();

  const matches = recipes.map((recipe) => {
    const ingredients = recipe.recipe_ingredients;

    const matched: typeof ingredients = [];
    const maybe: typeof ingredients = [];
    const missing: typeof ingredients = [];

    let totalScore = 0;

    for (const ingredient of ingredients) {
      const match = matchIngredient(
        ingredient.ingredient_name,
        inventory,
        ingredient.quantity
      );

      const available = sumInventoryQuantity(
        match.inventoryItems,
        inventory
      );

      const quantityRatio = getQuantityRatio(
        ingredient.quantity,
        available
      );

      // -------------------------
      // EXACT MATCH
      // (enough exact alone, or exact-only inventory)
      // -------------------------
      if (match.type === "exact") {
        // 0–1: full cover scores 1 even if pooled display is 3/2
        totalScore += quantityRatio;

        if (quantityRatio >= 1) {
          matched.push(ingredient);
        } else {
          missing.push(ingredient);
        }
      }

      // -------------------------
      // MAYBE MATCH
      // (aliases only, or exact short + aliases pooled)
      // -------------------------
      else if (match.type === "maybe") {
        // 0–1 scaled: full maybe cover → 0.85
        totalScore += quantityRatio * MAYBE_SCORE_MULTIPLIER;

        maybe.push(ingredient);
      }

      // -------------------------
      // MISSING
      // -------------------------
      else {
        missing.push(ingredient);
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
  });

  return matches.sort((a, b) => b.score - a.score);
}
