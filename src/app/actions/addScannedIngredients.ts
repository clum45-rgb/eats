"use server";

import { DetectedIngredient } from "@/services/scanService";
import { addIngredient } from "@/services/inventoryService";

export async function addScannedIngredients(ingredients: DetectedIngredient[]) {
   
    for (const ingredient of ingredients) {
        await addIngredient(ingredient.name, ingredient.quantity, ingredient.unit);    
    }
    
}