/**
 * Upsert demo recipes from data/recipes.json into Supabase.
 *
 * Run:
 *   npx tsx --env-file=.env.local scripts/seed-recipes.ts
 *
 * Requires: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
 * (or NEXT_PUBLIC_SUPABASE_ANON_KEY). Add instructions/image_url/unit
 * columns first — see sql/add-recipe-demo-columns.sql.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function createSupabaseAdmin() {
  const url = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!key) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn(
      "Using anon key — prefer SUPABASE_SERVICE_ROLE_KEY for this script."
    );
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

type SeedIngredient = {
  ingredient_name: string;
  quantity: number;
  unit: string;
};

type SeedRecipe = {
  name: string;
  description: string;
  instructions: string;
  image_url: string | null;
  ingredients: SeedIngredient[];
};

type SeedFile = {
  recipes: SeedRecipe[];
};

async function tableHasColumn(
  supabase: SupabaseClient,
  table: string,
  column: string
): Promise<boolean> {
  const { error } = await supabase.from(table).select(column).limit(1);
  if (!error) return true;
  return !/could not find the .+ column|schema cache|does not exist/i.test(
    error.message
  );
}

async function main() {
  const supabase = createSupabaseAdmin();
  const filePath = path.join(process.cwd(), "data", "recipes.json");
  const payload = JSON.parse(await readFile(filePath, "utf8")) as SeedFile;
  const recipes = payload.recipes ?? [];

  if (recipes.length === 0) {
    throw new Error("data/recipes.json has no recipes");
  }

  const hasInstructions = await tableHasColumn(
    supabase,
    "recipes",
    "instructions"
  );
  const hasImageUrl = await tableHasColumn(supabase, "recipes", "image_url");
  const hasUnit = await tableHasColumn(
    supabase,
    "recipe_ingredients",
    "unit"
  );

  if (!hasInstructions || !hasImageUrl || !hasUnit) {
    console.warn(
      "Missing demo columns. Run sql/add-recipe-demo-columns.sql in the Supabase SQL editor, then re-seed to attach instructions, images, and units."
    );
    console.warn(
      `  instructions=${hasInstructions} image_url=${hasImageUrl} unit=${hasUnit}`
    );
  }

  console.log(`Seeding ${recipes.length} recipes…`);

  let upserted = 0;
  let failed = 0;

  for (const recipe of recipes) {
    const name = recipe.name.trim();
    if (!name) continue;

    try {
      const { data: existing, error: lookupError } = await supabase
        .from("recipes")
        .select("id")
        .eq("name", name)
        .maybeSingle();

      if (lookupError) {
        throw new Error(lookupError.message);
      }

      const recipeFields: Record<string, unknown> = {
        description: recipe.description,
      };
      if (hasInstructions) recipeFields.instructions = recipe.instructions;
      if (hasImageUrl) recipeFields.image_url = recipe.image_url;

      let recipeId: string | number;

      if (existing?.id != null) {
        const { error: updateError } = await supabase
          .from("recipes")
          .update(recipeFields)
          .eq("id", existing.id);

        if (updateError) {
          throw new Error(updateError.message);
        }

        recipeId = existing.id;
      } else {
        const { data: inserted, error: insertError } = await supabase
          .from("recipes")
          .insert({
            name,
            ...recipeFields,
          })
          .select("id")
          .single();

        if (insertError || inserted?.id == null) {
          throw new Error(insertError?.message ?? "insert returned no id");
        }

        recipeId = inserted.id;
      }

      const { error: deleteError } = await supabase
        .from("recipe_ingredients")
        .delete()
        .eq("recipe_id", recipeId);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      const rows = recipe.ingredients.map((ingredient) => {
        const row: Record<string, unknown> = {
          recipe_id: recipeId,
          ingredient_name: ingredient.ingredient_name,
          quantity: ingredient.quantity,
        };
        if (hasUnit) row.unit = ingredient.unit;
        return row;
      });

      if (rows.length > 0) {
        const { error: ingredientsError } = await supabase
          .from("recipe_ingredients")
          .insert(rows);

        if (ingredientsError) {
          throw new Error(ingredientsError.message);
        }
      }

      upserted += 1;
      console.log(`[${upserted}/${recipes.length}] ${name}`);
    } catch (err) {
      failed += 1;
      console.error(
        `failed: ${name}`,
        err instanceof Error ? err.message : err
      );
    }
  }

  console.log(`Done. Upserted ${upserted}, failed ${failed}.`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
