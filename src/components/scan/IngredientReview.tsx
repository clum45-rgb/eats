"use client";

import { useState } from "react";
import type { DetectedIngredient } from "@/services/scanService";
import { addScannedIngredients } from "@/app/actions/addScannedIngredients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

type Props = {
  ingredients: DetectedIngredient[];
};

export default function IngredientReview({ ingredients }: Props) {
  const [items, setItems] = useState(ingredients);
  const [isConfirming, setIsConfirming] = useState(false);
  const router = useRouter();

  function updateQuantity(index: number, change: number) {
    setItems((current) =>
      current.map((item, i) => {
        if (i !== index) return item;

        return {
          ...item,
          quantity: Math.max(0.1, item.quantity + change),
        };
      })
    );
  }

  function setQuantity(index: number, value: string) {
    setItems((current) =>
      current.map((item, i) => {
        if (i !== index) return item;
        return { ...item, quantity: value === "" ? "" : parseFloat(value) || "" };
      })
    );
  }

  function setUnit(index: number, value: string) {
    setItems((current) =>
      current.map((item, i) => {
        if (i !== index) return item;
        return { ...item, unit: value };
      })
    );
  }

  function removeItem(index: number) {
    setItems((current) => current.filter((_, i) => i !== index));
  }

  function canConfirm() {
    return items.length > 0 && items.every((item) => {
      const qty = typeof item.quantity === "string" ? parseFloat(item.quantity) : item.quantity;
      return !isNaN(qty) && qty > 0 && item.unit.trim() !== "";
    });
  }

  async function handleConfirm() {
    if (!canConfirm()) return;

    try {
      setIsConfirming(true);
      const validItems = items.map((item) => ({
        ...item,
        quantity: typeof item.quantity === "string" ? parseFloat(item.quantity) : item.quantity,
      }));
      await addScannedIngredients(validItems);
      router.push("/pages/inventory");
    } catch (error) {
      console.error("Failed to add ingredients:", error);
    } finally {
      setIsConfirming(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-semibold tracking-tight">
          Review ingredients
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Adjust quantities and units before adding them to your inventory.
        </p>
      </div>

      <div className="space-y-2">
        {items.map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            className="flex flex-col gap-3 rounded-xl border border-border/70 bg-card/60 p-4"
          >
            <div className="flex items-center justify-between">
              <p className="font-medium capitalize text-foreground">
                {item.name}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => removeItem(index)}
                aria-label={`Remove ${item.name}`}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>

            <div className="flex items-center gap-3">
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

                <Input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={item.quantity}
                  onChange={(e) => setQuantity(index, e.target.value)}
                  className="w-20 text-center tabular-nums"
                  aria-label={`Quantity of ${item.name}`}
                  required
                />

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

              <Input
                type="text"
                value={item.unit}
                onChange={(e) => setUnit(index, e.target.value)}
                className="w-24"
                placeholder="Unit"
                aria-label={`Unit for ${item.name}`}
                required
              />
            </div>
          </div>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground py-8">
          No ingredients to add. Scan another image to get started.
        </p>
      ) : (
        <Button
          type="button"
          size="lg"
          onClick={handleConfirm}
          disabled={isConfirming || !canConfirm()}
          className="w-full"
        >
          {isConfirming ? "Adding to inventory…" : "Confirm and add to inventory"}
        </Button>
      )}
      
      {!canConfirm() && items.length > 0 && (
        <p className="text-center text-sm text-destructive">
          Please fill in all quantities and units before confirming.
        </p>
      )}
    </div>
  );
}
