import { getUser } from "@/app/actions/auth";
import { createClient } from "@/lib/supabase/server";

export async function getShoppingList() {
    const supabase = await createClient();
    const user = await getUser();
    const { data, error } = await supabase
        .from("shopping_list")
        .select("*")
        .eq("user_id", user?.id);
    if (error) {
        console.error(error);
        return null;
    }
    return data;
}

export async function addToShoppingList(ingredient: string) {
    const supabase = await createClient();
    const user = await getUser();
    const { data, error } = await supabase
        .from("shopping_list")
        .insert({ ingredient, user_id: user?.id });
    if (error) {
        console.error(error);
        return null;
    }

    return data;
}

export async function removeFromShoppingList(ingredient: string) {
    const supabase = await createClient();
    const user = await getUser();
    const { data, error } = await supabase
        .from("shopping_list")
        .delete()
        .eq("ingredient", ingredient)
        .eq("user_id", user?.id);
    if (error) {
        console.error(error);
        return null;
    }
    return data;
}   
// export async function togglePurchased