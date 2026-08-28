import { ingredientAliases } from "./ingredientAliases";
import { normalizeIngredient } from "@/services/ingredientService";
import { findSimilarIngredients } from "@/services/ingredientVectorService";

export type IngredientMatch = {
  type: "exact" | "maybe" | "missing";
  /** Inventory item names that count toward have/need for this match. */
  inventoryItems: string[];
};

type InventoryItem = {
  name: string;
  quantity: number;
};

export type SimilarRow = {
  ingredient_name?: string;
};

export type SimilarLookup = (
  recipeIngredient: string
) => Promise<SimilarRow[] | null>;

function dedupeNames(names: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const name of names) {
    const key = normalizeIngredient(name);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }
  return result;
}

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

/** Direct name matches only (not aliases). */
export function getDirectInventoryNames(
  recipeIngredient: string,
  inventoryIngredients: string[]
): string[] {
  const recipe = normalizeIngredient(recipeIngredient);
  return inventoryIngredients.filter(
    (inv) => normalizeIngredient(inv) === recipe
  );
}

/**
 * Match a recipe ingredient against inventory.
 *
 * - Direct name only → exact (when qty covers need)
 * - Aliases + vector similars are substitutes → maybe when they help cover need
 * - 2 substitutes covering need → maybe 2/2 (not exact)
 * - Otherwise missing
 */
export async function matchIngredient(
  recipeIngredient: string,
  inventory: InventoryItem[],
  requiredQuantity: number,
  similarLookup: SimilarLookup = findSimilarIngredients
): Promise<IngredientMatch> {
  if (inventory.length === 0) {
    return { type: "missing", inventoryItems: [] };
  }

  const inventoryNames = inventory.map((item) => item.name);
  const required = Math.max(requiredQuantity, 0);

  const directNames = getDirectInventoryNames(
    recipeIngredient,
    inventoryNames
  );
  const directQuantity = sumInventoryQuantity(directNames, inventory);

  // Enough of the literal ingredient → exact (do not count substitutes)
  if (directQuantity > 0 && directQuantity >= required) {
    return {
      type: "exact",
      inventoryItems: directNames,
    };
  }

  const directKeys = new Set(
    directNames.map((name) => normalizeIngredient(name))
  );

  const aliasNames = getAliasInventoryNames(
    recipeIngredient,
    inventoryNames
  ).filter((name) => !directKeys.has(normalizeIngredient(name)));

  let similarNames: string[] = [];
  try {
    const similar = (await similarLookup(
      recipeIngredient
    )) as SimilarRow[] | null;

    const seen = new Set<string>(
      aliasNames.map((name) => normalizeIngredient(name))
    );

    for (const row of similar ?? []) {
      const name = row.ingredient_name?.trim();
      if (!name) continue;

      const key = normalizeIngredient(name);
      if (directKeys.has(key) || seen.has(key)) continue;

      const inInventory = inventoryNames.find(
        (inv) => normalizeIngredient(inv) === key
      );
      if (!inInventory) continue;

      seen.add(key);
      similarNames.push(inInventory);
    }
  } catch (error) {
    console.error("findSimilarIngredients failed:", error);
    similarNames = [];
  }

  const substituteNames = dedupeNames([...aliasNames, ...similarNames]);
  const substituteQuantity = sumInventoryQuantity(substituteNames, inventory);
  const pooledQuantity = directQuantity + substituteQuantity;
  const pooledNames = dedupeNames([...directNames, ...substituteNames]);

  // Substitutes present and pooled qty covers need → maybe
  // (e.g. 2 brown eggs for "egg", or 1 cheddar + 1 swiss for "cheese")
  if (substituteNames.length > 0 && pooledQuantity >= required) {
    return {
      type: "maybe",
      inventoryItems: pooledNames,
    };
  }

  // Still short → missing
  return {
    type: "missing",
    inventoryItems: pooledNames,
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
