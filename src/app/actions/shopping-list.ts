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
    .from("shopping_list")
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
    .from("shopping_list")
    .delete()
    .eq("ingredient", ingredient)
    .eq("user_id", user.id);

  if (error) {
    console.error(error);
  }
}
