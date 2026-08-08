"use server";

import { createClient } from "@/lib/supabase/server";

export async function uploadIngredientImage(formData: FormData) {
    const file = formData.get("image");

    if (!(file instanceof File)) {
        throw new Error("No image provided");
    }

    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("User is not authenticated");
    }

    const filePath = `${user.id}/${crypto.randomUUID()}-${file.name}`;

    const { error } = await supabase.storage
        .from("ingredient-images")
        .upload(filePath, file);

    if (error) {
        throw error;
    }

    return filePath;
}