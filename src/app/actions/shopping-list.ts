"use server";

import { createClient } from "@/lib/supabase/server";

export async function addToShoppingList(ingredient: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { error } = await supabase
    .from("shopping_items")
    .insert({ ingredient_name: ingredient, user_id: user.id });

  if (error) {
    console.error(error);
  }
}

export async function removeFromShoppingList(ingredient: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { error } = await supabase
    .from("shopping_items")
    .delete()
    .eq("ingredient", ingredient)
    .eq("user_id", user.id);

  if (error) {
    console.error(error);
  }
}

export async function purchaseIngredient(id: number) {
  const supabase = await createClient();

  const {
      data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
      throw new Error("User not authenticated.");
  }

  const { data: item, error } = await supabase
      .from("shopping_items")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

  if (error) {
      throw error;
  }

  await supabase
      .from("shopping_items")
      .update({
          purchased: true,
      })
      .eq("id", id)
      .eq("user_id", user.id);

  const ingredientName = item.ingredient_name;
  const quantity = item.quantity;
  const unit = item.unit;

  await supabase.from("inventory_items").insert({
    name: ingredientName,
    quantity: quantity,
    unit: unit,
    user_id: user.id,
  });


}
