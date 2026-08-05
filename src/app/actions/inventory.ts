"use server";

import { supabase } from "@/lib/supabase";

export async function addIngredient(
    formData: FormData
) {
    const name = formData.get("name");
    const quantity = formData.get("quantity");
    const unit = formData.get("unit");

    const { error } = await supabase
        .from("inventory_items")
        .insert([
            {
                name,
                quantity,
                unit,
            },
        ]);

    if (error) {
        console.error(error);
    }
}

export async function getIngredients() {
    const { data, error } = await supabase.from("inventory_items").select("*");

    if (error) {
        console.error(error);
        return [];
    }

    return data;
}

export async function deleteIngredient(id: string) {
    const { error } = await supabase.from("inventory_items").delete().eq("id", id);

    if (error) {
        console.error(error);
    }
}

export async function updateIngredient(id: string, name: string, quantity: number, unit: string) {
    const { error } = await supabase.from("inventory_items").update({ name, quantity, unit }).eq("id", id);

    if (error) {
        console.error(error);
    }
}
