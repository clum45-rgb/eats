import { createClient } from "@/lib/supabase/server";

export async function getShoppingList() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.error("User not found");
    return [];
  }

  const { data, error } = await supabase
    .from("shopping_ingredients")
    .select("*")
    .eq("user_id", user.id)
    .eq("purchased", false);


  if (error) {
    console.error(error);
    return [];
  }

  return data ?? [];
}
