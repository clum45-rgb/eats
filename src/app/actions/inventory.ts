"use server";

import { createClient } from "@/lib/supabase/server";

export async function addIngredient(formData: FormData) {
  const name = formData.get("name");
  const quantity = formData.get("quantity");
  const unit = formData.get("unit");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { error } = await supabase.from("inventory_items").insert([
    {
      name,
      quantity,
      unit,
      user_id: user.id,
    },
  ]);

  if (error) {
    console.error(error);
  }
}

export async function getIngredients() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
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

  return data;
}

export async function deleteIngredient(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("inventory_items").delete().eq("id", id);

  if (error) {
    console.error(error);
  }
}

export async function updateIngredient(
  id: string,
  name: string,
  quantity: number,
  unit: string
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("inventory_items")
    .update({ name, quantity, unit })
    .eq("id", id);

  if (error) {
    console.error(error);
  }
}
