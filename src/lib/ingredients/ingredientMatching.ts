import { ingredientAliases } from "./ingredientAliases";
import { normalizeIngredient } from "@/services/ingredientService";

export type IngredientMatch = {
  type: "exact" | "maybe" | "missing";
  /** Inventory item names that cover this recipe ingredient (exact and/or aliases). */
  inventoryItems: string[];
};

type InventoryItem = {
  name: string;
  quantity: number;
};

/** Inventory names that can stand in for a recipe ingredient via aliases. */
export function getAliasInventoryNames(
  recipeIngredient: string,
  inventoryIngredients: string[]
): string[] {
  const recipe = normalizeIngredient(recipeIngredient);
  const aliases: string[] = [];

  for (const [inventoryAlias, targets] of Object.entries(ingredientAliases)) {
    const coversRecipe = targets.some(
      (target) => normalizeIngredient(target) === recipe
    );
    if (!coversRecipe) continue;

    const inInventory = inventoryIngredients.find(
      (inv) =>
        normalizeIngredient(inv) === normalizeIngredient(inventoryAlias)
    );
    if (inInventory) {
      aliases.push(inInventory);
    }
  }

  return aliases;
}

/**
 * Match a recipe ingredient against inventory.
 *
 * - Enough exact alone (e.g. 2/2 eggs) → exact, even if aliases also exist
 * - Exact present but short, plus aliases → maybe (pooled qty)
 * - Aliases only → maybe
 * - Exact only but short → exact (caller decides matched vs missing by qty)
 * - Nothing → missing
 */
export function matchIngredient(
  recipeIngredient: string,
  inventory: InventoryItem[],
  requiredQuantity: number
): IngredientMatch {
  const recipe = normalizeIngredient(recipeIngredient);
  const inventoryNames = inventory.map((item) => item.name);

  const exactName = inventoryNames.find(
    (inv) => normalizeIngredient(inv) === recipe
  );

  const aliasNames = getAliasInventoryNames(
    recipeIngredient,
    inventoryNames
  );

  const exactQuantity = exactName
    ? sumInventoryQuantity([exactName], inventory)
    : 0;

  const required = Math.max(requiredQuantity, 0);
  const exactCoversNeed = exactQuantity > 0 && exactQuantity >= required;

  // Enough exact on its own → matched path (still pool aliases for display qty)
  if (exactCoversNeed) {
    return {
      type: "exact",
      inventoryItems: exactName
        ? [exactName, ...aliasNames]
        : aliasNames,
    };
  }

  // Exact exists but not enough, aliases can help → maybe with pool
  if (exactName && aliasNames.length > 0) {
    return {
      type: "maybe",
      inventoryItems: [exactName, ...aliasNames],
    };
  }

  if (exactName) {
    return {
      type: "exact",
      inventoryItems: [exactName],
    };
  }

  if (aliasNames.length > 0) {
    return {
      type: "maybe",
      inventoryItems: aliasNames,
    };
  }

  return {
    type: "missing",
    inventoryItems: [],
  };
}

/** Sum quantities for the inventory items that cover a recipe ingredient. */
export function sumInventoryQuantity(
  inventoryItems: string[],
  inventory: InventoryItem[]
): number {
  return inventoryItems.reduce((sum, name) => {
    const item = inventory.find(
      (inv) =>
        normalizeIngredient(inv.name) === normalizeIngredient(name)
    );
    return sum + (item?.quantity ?? 0);
  }, 0);
}
