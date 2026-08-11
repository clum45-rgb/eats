import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getRecipes } from "@/services/recipeService";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

      <div className="animate-rise-delay-2 space-y-3">
        {recipes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border/80 bg-card/40 px-5 py-10 text-center text-muted-foreground">
            No recipes available yet.
          </p>
        ) : (
          recipes.map((recipe) => (
            <article
              key={recipe.id}
              className="rounded-2xl border border-border/70 bg-card/60 px-5 py-4 transition-colors hover:bg-card"
            >
              <h2 className="font-display text-xl font-semibold tracking-tight">
                {recipe.name}
              </h2>
              {recipe.description ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {recipe.description}
                </p>
              ) : null}
              <p className="mt-3 text-sm text-foreground/80">
                {recipe.recipe_ingredients
                  .map(
                    (ingredient: { ingredient_name: string }) =>
                      ingredient.ingredient_name
                  )
                  .join(" · ")}
              </p>
            </article>
          ))
        )}
      </div>
    </PageShell>
  );
}
