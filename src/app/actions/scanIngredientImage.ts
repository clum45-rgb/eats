"use server";

import { scanImage } from "@/services/scanService";

export async function scanIngredientImage(path: string) {
    return await scanImage(path);
}