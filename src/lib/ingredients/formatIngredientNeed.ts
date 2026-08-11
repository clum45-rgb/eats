import {
  getDirectInventoryNames,
  sumInventoryQuantity,
} from "./ingredientMatching";

type InventoryItem = {
  name: string;
  quantity: number;
};

type RecipeIngredientLike = {
  ingredient_name: string;
  quantity?: number | null;
  /** When set by matching, preferred over recomputing from inventory. */
  availableQuantity?: number;
};

/**
 * Direct name coverage only. Prefer availableQuantity from match results.
 */
export function getAvailableQuantity(
  recipeIngredientName: string,
  inventory: InventoryItem[]
): number {
  const inventoryNames = inventory.map((item) => item.name);
  const directNames = getDirectInventoryNames(
    recipeIngredientName,
    inventoryNames
  );
  return sumInventoryQuantity(directNames, inventory);
}

/** e.g. "6/4 flour" — available / required name */
export function formatIngredientNeed(
  ingredient: RecipeIngredientLike,
  inventory: InventoryItem[]
): string {
  const available =
    typeof ingredient.availableQuantity === "number"
      ? ingredient.availableQuantity
      : getAvailableQuantity(ingredient.ingredient_name, inventory);
  const required = ingredient.quantity ?? 0;
  return `${available}/${required} ${ingredient.ingredient_name}`;
}
