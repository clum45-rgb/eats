import { createClient } from "@/lib/supabase/server";
import { getInventory } from "./inventoryService";
import { normalizeIngredient } from "./ingredientService";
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

  const inventoryItems = inventory.map((item) => normalizeIngredient(item.name));

  const matches = recipes.map((recipe) => {
    const ingredients = recipe.recipe_ingredients;
    
    const matched = ingredients.filter((ingredient: { ingredient_name: string, quantity: number }) =>
        inventoryItems.includes(normalizeIngredient(ingredient.ingredient_name)) && ingredient.quantity <= inventory.find((item) => 
            normalizeIngredient(item.name) === normalizeIngredient(ingredient.ingredient_name))?.quantity
    )

    const missing = ingredients.filter((ingredient: { ingredient_name: string, quantity: number }) =>
        !inventoryItems.includes(normalizeIngredient(ingredient.ingredient_name))
        || ingredient.quantity > inventory.find((item) => 
            normalizeIngredient(item.name) === normalizeIngredient(ingredient.ingredient_name))?.quantity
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
