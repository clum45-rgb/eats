import {
  getAliasInventoryNames,
  sumInventoryQuantity,
} from "./ingredientMatching";
import { normalizeIngredient } from "@/services/ingredientService";

type InventoryItem = {
  name: string;
  quantity: number;
};

type RecipeIngredientLike = {
  ingredient_name: string;
  quantity?: number | null;
};

/** How much of this recipe ingredient is available (exact + aliases pooled). */
export function getAvailableQuantity(
  recipeIngredientName: string,
  inventory: InventoryItem[]
): number {
  const inventoryNames = inventory.map((item) => item.name);
  const recipe = normalizeIngredient(recipeIngredientName);

  const exact = inventoryNames.filter(
    (name) => normalizeIngredient(name) === recipe
  );
  const aliases = getAliasInventoryNames(
    recipeIngredientName,
    inventoryNames
  );

  return sumInventoryQuantity([...exact, ...aliases], inventory);
}

/** e.g. "6/4 flour" — available / required name */
export function formatIngredientNeed(
  ingredient: RecipeIngredientLike,
  inventory: InventoryItem[]
): string {
  const available = getAvailableQuantity(ingredient.ingredient_name, inventory);
  const required = ingredient.quantity ?? 0;
  return `${available}/${required} ${ingredient.ingredient_name}`;
}
