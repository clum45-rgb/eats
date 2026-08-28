import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getRecipes } from "@/services/recipeService";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RecipeList } from "@/components/recipes/RecipeList";

export default async function RecipesPage() {
  const user = await getUser();

  if (!user) {
    redirect("/pages/signin");
  }

  const recipes = await getRecipes();

  return (
    <PageShell>
      <PageHeader
        title="Recipes"
        description="Browse recipes, then check matches against your inventory."
        meta={user.email}
      />

      <div className="mb-6 animate-rise-delay-1">
        <Link
          href="/pages/reccomendations"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          See what you can make
        </Link>
      </div>

      <div className="animate-rise-delay-2">
        {recipes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border/80 bg-card/40 px-5 py-10 text-center text-muted-foreground">
            No recipes available yet.
          </p>
        ) : (
          <RecipeList
            recipes={recipes.map((recipe) => ({
              id: recipe.id,
              name: recipe.name,
              description: recipe.description,
              image_url: recipe.image_url ?? null,
              recipe_ingredients: recipe.recipe_ingredients ?? [],
            }))}
          />
        )}
      </div>
    </PageShell>
  );
}
