import { createClient } from "@/lib/supabase/server";
import { normalizeIngredient } from "@/services/ingredientService";
import { createEmbedding } from "@/services/embeddingService";
export async function addIngredient(
    name: string,
    quantity: number,
    unit: string
) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User not authenticated.");
    }
    if (quantity === 0 || quantity === null) {
      quantity = 1;
    }
    const { data: existingItem, error: existingItemError } = await supabase
        .from("inventory_ingredients")
        .select("*")
        .eq("name", normalizeIngredient(name))
        .eq("user_id", user.id)
        .maybeSingle();

    if (existingItemError) {
        throw existingItemError;
    }

    if (existingItem) {
      const { error } = await supabase
        .from("inventory_ingredients")
        .update({
          quantity: existingItem.quantity + quantity,
        })
        .eq("id", existingItem.id);

        if (error) {
            throw error;
        }
        return
    }

    const normalizedName = normalizeIngredient(name);
    const embedding = await createEmbedding(normalizedName);

    const { error: newItemError } = await supabase
        .from("inventory_ingredients")
        .insert({
            name: normalizedName,
            quantity,
            unit,
            user_id: user.id,
            embedding,
        });
        if (newItemError) {
            throw newItemError; 
        }
     return;
}

export async function getInventory() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.error("User not found");
    return [];
  }

  const { data, error } = await supabase
    .from("inventory_ingredients")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    console.error(error);
    return [];
  }

  return data ?? [];
}
