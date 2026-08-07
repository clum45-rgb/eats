import { createClient } from "@/lib/supabase/server";

export async function addIngredient(
    name: string,
    quantity?: number,
    unit?: string
) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User not authenticated.");
    }

    const { error } = await supabase
        .from("inventory_items")
        .insert([
            {
                name,
                quantity,
                unit,
                user_id: user.id,
            },
        ]);

    if (error) {
        throw error;
    }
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
    .from("inventory_items")
    .select("*")
    .eq("user_id", user.id);

  if (error) {
    console.error(error);
    return [];
  }

  return data ?? [];
}
