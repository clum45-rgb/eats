"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";

export type RecipeListItem = {
  id: string | number;
  name: string;
  description?: string | null;
  image_url?: string | null;
  recipe_ingredients: { ingredient_name: string }[];
};

export function RecipeList({ recipes }: { recipes: RecipeListItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recipes;

    return recipes.filter((recipe) => {
      if (recipe.name.toLowerCase().includes(q)) return true;
      if (recipe.description?.toLowerCase().includes(q)) return true;
      return recipe.recipe_ingredients.some((ingredient) =>
        ingredient.ingredient_name.toLowerCase().includes(q)
      );
    });
  }, [recipes, query]);

  return (
    <div className="space-y-4">
      <label className="block space-y-1.5 text-sm">
        <span className="font-medium">Search</span>
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name or ingredient"
          aria-label="Search recipes"
        />
      </label>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/80 bg-card/40 px-5 py-10 text-center text-muted-foreground">
          No recipes match that search.
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((recipe) => (
            <Link
              key={recipe.id}
              href={`/pages/recipes/${recipe.id}`}
              className="block rounded-2xl border border-border/70 bg-card/60 px-5 py-4 transition-colors hover:bg-card"
            >
              <article className="flex gap-4">
                {recipe.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={recipe.image_url}
                    alt=""
                    className="hidden size-20 shrink-0 rounded-xl object-cover sm:block"
                  />
                ) : null}
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-semibold tracking-tight">
                    {recipe.name}
                  </h2>
                  {recipe.description ? (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {recipe.description}
                    </p>
                  ) : null}
                  <p className="mt-3 line-clamp-2 text-sm text-foreground/80">
                    {recipe.recipe_ingredients
                      .map((ingredient) => ingredient.ingredient_name)
                      .join(" · ")}
                  </p>
                </div>
              </article>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
