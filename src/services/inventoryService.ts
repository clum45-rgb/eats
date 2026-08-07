import { createClient } from "@/lib/supabase/server";

export async function getInventory() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.error("User not found");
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

  return data ?? [];
}
