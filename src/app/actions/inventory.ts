"use server";

import { supabase } from "@/lib/supabase";

export async function addIngredient(formData: FormData) {
    const name = formData.get("name");
    if (!name) return;

    const { error } = await supabase.from("inventory_items").insert({ name, });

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