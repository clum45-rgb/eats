import { createClient } from "@/lib/supabase/server";
import { getInventory } from "./inventoryService";
import { normalizeIngredient } from "./ingredientService";
import { matchIngredient } from "@/lib/ingredients/ingredientMatching";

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

  const inventoryNames = inventory.map((item) => item.name);

  const matches = recipes.map((recipe) => {
    const ingredients = recipe.recipe_ingredients;

    const matched: typeof ingredients = [];
    const maybe: typeof ingredients = [];
    const missing: typeof ingredients = [];

    for (const ingredient of ingredients) {
      const type = matchIngredient(ingredient.ingredient_name, inventoryNames);

      if (type === "exact") {
        const invItem = inventory.find(
          (item) =>
            normalizeIngredient(item.name) ===
            normalizeIngredient(ingredient.ingredient_name)
        );

        if (invItem && ingredient.quantity <= invItem.quantity) {
          matched.push(ingredient);
        } else {
          missing.push(ingredient);
        }
      } else if (type === "maybe") {
        maybe.push(ingredient);
      } else {
        missing.push(ingredient);
      }
    }

    const score = matched.length / ingredients.length;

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
