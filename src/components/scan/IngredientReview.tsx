"use client";

import { useState } from "react";
import type { DetectedIngredient } from "@/services/scanService";
import { addScannedIngredients } from "@/app/actions/addScannedIngredients";
type Props = {
    ingredients: DetectedIngredient[];
};

export default function IngredientReview({ ingredients }: Props) {
    const [items, setItems] = useState(ingredients);

    function updateQuantity(index: number, change: number) {
        setItems((current) =>
            current.map((item, i) => {
                if (i !== index) return item;

                return {
                    ...item,
                    quantity: Math.max(0, item.quantity + change),
                };
            })
        );
    }

    return (
        <div className="space-y-4">
            {items.map((item, index) => (
                <div
                    key={`${item.name}-${index}`}
                    className="flex items-center justify-between"
                >
                    <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-500">
                            {item.unit}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => updateQuantity(index, -1)}
                            className="rounded border px-3 py-1"
                        >
                        
                        </button>

                        <span className="min-w-8 text-center">
                            {item.quantity}
                        </span>

                        <button
                            type="button"
                            onClick={() => updateQuantity(index, 1)}
                            className="rounded border px-3 py-1"
                        >
                            +
                        </button>
                    </div>
                   
                </div>
                
            ))}
            <button
                type="button"
                onClick={() => addScannedIngredients(items)}
                className="rounded border px-3 py-1"
            >
                Add All to Inventory
            </button>
        </div>
    );
}