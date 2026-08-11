import { ingredientAliases } from "./ingredientAliases";
import { normalizeIngredient } from "@/services/ingredientService";

export type IngredientMatchType = "exact" | "maybe" | "missing";

export function matchIngredient(
  recipeIngredient: string,
  inventoryIngredients: string[]
): IngredientMatchType {
  const recipe = normalizeIngredient(recipeIngredient);

  const exactMatch = inventoryIngredients.some(
    (inv) => normalizeIngredient(inv) === recipe
  );

  if (exactMatch) {
    return "exact";
  }

  // Alias map is inventory name → recipe names it can stand in for
  // e.g. "brown eggs": ["eggs"] with inventory "brown eggs" + recipe "eggs" → maybe
  const maybeMatch = Object.entries(ingredientAliases).some(
    ([inventoryAlias, targets]) => {
      const hasInInventory = inventoryIngredients.some(
        (inv) =>
          normalizeIngredient(inv) === normalizeIngredient(inventoryAlias)
      );

      if (!hasInInventory) {
        return false;
      }

      return targets.some((target) => normalizeIngredient(target) === recipe);
    }
  );

  if (maybeMatch) {
    return "maybe";
  }

  return "missing";
}
