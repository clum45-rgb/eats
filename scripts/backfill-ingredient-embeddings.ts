/**
 * One-time backfill: set the embedding column on each inventory_ingredients row.
 *
 * Run:
 *   npx tsx --env-file=.env.local scripts/backfill-ingredient-embeddings.ts
 *
 * Requires: OPENAI_API_KEY, NEXT_PUBLIC_SUPABASE_URL,
 * and SUPABASE_SERVICE_ROLE_KEY (preferred) or NEXT_PUBLIC_SUPABASE_ANON_KEY.
 */

import { createClient } from "@supabase/supabase-js";
import { createEmbedding } from "../src/services/embeddingService";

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

type InventoryRow = {
  id: number;
  name: string;
  embedding: number[] | string | null;
};

async function main() {
  requireEnv("OPENAI_API_KEY");
  const supabase = createSupabaseAdmin();

  const { data: rows, error } = await supabase
    .from("inventory_ingredients")
    .select("id, name, embedding");

  if (error) {
    throw new Error(`inventory_ingredients: ${error.message}`);
  }

  const allRows = (rows ?? []) as InventoryRow[];
  const toEmbed = allRows.filter((row) => !row.embedding && row.name?.trim());

  console.log(`Found ${allRows.length} inventory ingredients`);
  console.log(`Already embedded: ${allRows.length - toEmbed.length}`);
  console.log(`To embed: ${toEmbed.length}`);

  if (toEmbed.length === 0) {
    console.log("Nothing to do.");
    return;
  }

  let updated = 0;
  let failed = 0;

  for (const row of toEmbed) {
    const name = row.name.trim();

    try {
      const embedding = await createEmbedding(name);

      const { error: updateError } = await supabase
        .from("inventory_ingredients")
        .update({ embedding })
        .eq("id", row.id);

      if (updateError) {
        throw new Error(updateError.message);
      }

      updated += 1;
      console.log(
        `[${updated + failed}/${toEmbed.length}] embedded: ${name} (id ${row.id})`
      );
    } catch (err) {
      failed += 1;
      console.error(
        `[${updated + failed}/${toEmbed.length}] failed: ${name} (id ${row.id})`,
        err instanceof Error ? err.message : err
      );
    }
  }

  console.log(`Done. Updated ${updated}, failed ${failed}.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
