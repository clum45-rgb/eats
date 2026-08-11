"use server";

import { createClient } from "@/lib/supabase/server";
import {addIngredient} from "@/services/inventoryService";
export async function addToShoppingList(ingredient: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { error } = await supabase
    .from("shopping_ingredients")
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
    .from("shopping_ingredients")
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
      .from("shopping_ingredients")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

  if (error) {
      throw error;
  }

  await supabase
      .from("shopping_ingredients")
      .update({
          purchased: true,
      })
      .eq("id", id)
      .eq("user_id", user.id);

  const ingredientName = item.ingredient_name;
  const quantity = item.quantity;
  const unit = item.unit;

  await addIngredient(ingredientName, quantity, unit);

}

export async function clearShoppingList() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { error } = await supabase
    .from("shopping_ingredients")
    .delete()
    .eq("user_id", user.id)
    .eq("purchased", false);

  if (error) {
    console.error(error);
  }
}
