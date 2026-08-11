import { createEmbedding } from "./embeddingService";
import { createClient } from "@supabase/supabase-js";

export async function findSimilarIngredients(
    ingredient: string
  ) {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );

    const embedding = await createEmbedding(ingredient);
  
    const { data, error } = await supabase.rpc(
      "match_ingredients_to_inventory",
      {
        query_embedding: embedding,
        match_threshold: 0.47,
        match_count: 5,
      }
    );
  
    if (error) {
      throw error;
    }
  
    return data;
  }