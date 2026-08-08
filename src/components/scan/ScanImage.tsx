"use client";

import { useState } from "react";
import { uploadIngredientImage } from "@/app/actions/uploadIngredientImage";
import { scanIngredientImage } from "@/app/actions/scanIngredientImage";
import IngredientReview from "./IngredientReview";
import type { DetectedIngredient } from "@/services/scanService";

export default function TestScan() {
    const [ingredients, setIngredients] = useState<
        DetectedIngredient[] | null
    >(null);

    const [loading, setLoading] = useState(false);

    async function handleScan(formData: FormData) {
        try {
            setLoading(true);

            const path = await uploadIngredientImage(formData);

            const result = await scanIngredientImage(path);

            setIngredients(result);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            <form action={handleScan} className="space-y-4">
                <input
                    type="file"
                    name="image"
                    accept="image/*"
                    required
                />

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
                >
                    {loading ? "Scanning..." : "Scan Ingredients"}
                   
                </button>
            </form>

            {ingredients && (
                <IngredientReview ingredients={ingredients} />
            )}
        </div>
    );
}