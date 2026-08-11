"use server";

import { createClient } from "@/lib/supabase/server";
import { addIngredient } from "@/services/inventoryService";

export async function addIngredientAction(
  formData: FormData
) {
  const name = formData.get("name") as string;
  const quantity = Number(formData.get("quantity"));
  const unit = formData.get("unit") as string;

  await addIngredient(
      name,
      quantity,
      unit
  );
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
    .from("inventory_ingredients")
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
  const { error } = await supabase.from("inventory_ingredients").delete().eq("id", id);

  if (error) {
    console.error(error);
  }
}

export async function clearInventory() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return;
  }

  const { error } = await supabase
    .from("inventory_ingredients")
    .delete()
    .eq("user_id", user.id);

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
    .from("inventory_ingredients")
    .update({ name, quantity, unit })
    .eq("id", id);

  if (error) {
    console.error(error);
  }
}
