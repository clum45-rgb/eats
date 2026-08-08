"use client";

import { useState } from "react";
import { testScan } from "@/app/actions/testScan";
import IngredientReview from "./IngredientReview";
import type { DetectedIngredient } from "@/services/scanService";

export default function TestScan() {
    const [ingredients, setIngredients] = useState<
        DetectedIngredient[] | null
    >(null);

    async function handleScan() {
        const result = await testScan();
        setIngredients(result);
    }

    return (
        <div className="space-y-6">
            <button
                type="button"
                onClick={handleScan}
                className="rounded bg-black px-4 py-2 text-white"
            >
                Test Scan
            </button>

            {ingredients && (
                <IngredientReview ingredients={ingredients} />
            )}
        </div>
    );
}