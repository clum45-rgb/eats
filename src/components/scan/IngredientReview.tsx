"use client";

import { useState } from "react";
import type { DetectedIngredient } from "@/services/scanService";
import { addScannedIngredients } from "@/app/actions/addScannedIngredients";
import { Button } from "@/components/ui/button";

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
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight">
          Review ingredients
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Adjust quantities before adding them to your inventory.
        </p>
      </div>

      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/60 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="font-medium capitalize text-foreground">
                {item.name}
              </p>
              <p className="text-sm text-muted-foreground">{item.unit}</p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => updateQuantity(index, -1)}
                aria-label={`Decrease ${item.name}`}
              >
                −
              </Button>

              <span className="min-w-8 text-center tabular-nums font-medium">
                {item.quantity}
              </span>

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => updateQuantity(index, 1)}
                aria-label={`Increase ${item.name}`}
              >
                +
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Button type="button" size="lg" onClick={() => addScannedIngredients(items)}>
        Add all to inventory
      </Button>
    </div>
  );
}
