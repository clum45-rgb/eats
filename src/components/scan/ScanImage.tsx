"use client";

import { useState } from "react";
import { uploadIngredientImage } from "@/app/actions/uploadIngredientImage";
import { scanIngredientImage } from "@/app/actions/scanIngredientImage";
import IngredientReview from "./IngredientReview";
import type { DetectedIngredient } from "@/services/scanService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function TestScan() {
  const [ingredients, setIngredients] = useState<DetectedIngredient[] | null>(
    null
  );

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
    <div className="space-y-8">
      <form
        action={handleScan}
        className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card/70 p-5 sm:flex-row sm:items-end"
      >
        <label className="min-w-0 flex-1 space-y-1.5 text-sm">
          <span className="font-medium">Photo</span>
          <Input
            type="file"
            name="image"
            accept="image/*"
            required
            className="cursor-pointer file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-1 file:text-sm file:font-medium file:text-secondary-foreground"
          />
        </label>

        <Button type="submit" disabled={loading} size="lg">
          {loading ? "Scanning…" : "Scan ingredients"}
        </Button>
      </form>

      {ingredients ? <IngredientReview ingredients={ingredients} /> : null}
    </div>
  );
}
