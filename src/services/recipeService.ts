import { createClient } from "@/lib/supabase/server";
import { getInventory } from "./inventoryService";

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

  const inventoryItems = inventory.map((item) => item.name.toLowerCase());

  const matches = recipes.map((recipe) => {
    const ingredients = recipe.recipe_ingredients;
    
    const matched = ingredients.filter((ingredient: { ingredient_name: string }) =>
        inventoryItems.includes(ingredient.ingredient_name.toLowerCase())
    )

    const missing = ingredients.filter((ingredient: { ingredient_name: string }) =>
        !inventoryItems.includes(ingredient.ingredient_name.toLowerCase())
    )

    const score = matched.length / ingredients.length;

    return {
        ...recipe,
        matched,
        missing,
        score
    }
  });

    
  return matches.sort((a, b) => b.score - a.score);
}
