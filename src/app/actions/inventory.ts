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