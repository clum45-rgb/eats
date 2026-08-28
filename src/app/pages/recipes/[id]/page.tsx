import { redirect, notFound } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getRecipeById } from "@/services/recipeService";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function instructionSteps(instructions: string): string[] {
  const byLine = instructions
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (byLine.length > 1) {
    return byLine;
  }

  const single = byLine[0] ?? "";
  const bySentence = single
    .split(/(?<=\.)\s+(?=[A-Z])/)
    .map((step) => step.trim())
    .filter(Boolean);

  return bySentence.length > 0 ? bySentence : single ? [single] : [];
}

export default async function RecipeDetailPage({
  params,
}: PageProps<"/pages/recipes/[id]">) {
  const user = await getUser();

  if (!user) {
    redirect("/pages/signin");
  }

  const { id } = await params;
  const recipe = await getRecipeById(id);

  if (!recipe) {
    notFound();
  }

  const steps = instructionSteps(recipe.instructions ?? "");
  const ingredients = recipe.recipe_ingredients ?? [];

  return (
    <PageShell>
      <div className="mb-6 animate-rise">
        <Link
          href="/pages/recipes"
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          ← All recipes
        </Link>
      </div>

      <PageHeader
        title={recipe.name}
        description={recipe.description ?? undefined}
        meta={user.email}
      />

      {recipe.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={recipe.image_url}
          alt={recipe.name}
          className="mb-8 max-h-80 w-full animate-rise-delay-1 rounded-2xl object-cover"
        />
      ) : null}

      <section className="animate-rise-delay-2 mb-10">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Ingredients
        </h2>
        {ingredients.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No ingredients listed.
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {ingredients.map(
              (
                ingredient: {
                  id?: string | number;
                  ingredient_name: string;
                  quantity?: number | null;
                  unit?: string | null;
                },
                index: number
              ) => (
                <li
                  key={ingredient.id ?? `${ingredient.ingredient_name}-${index}`}
                  className="rounded-xl border border-border/70 bg-card/60 px-4 py-3 text-sm"
                >
                  <span className="font-medium capitalize">
                    {ingredient.ingredient_name}
                  </span>
                  <span className="text-muted-foreground">
                    {" — "}
                    {ingredient.quantity ?? ""}{" "}
                    {ingredient.unit ?? ""}
                  </span>
                </li>
              )
            )}
          </ul>
        )}
      </section>

      <section className="animate-rise-delay-2">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Instructions
        </h2>
        {steps.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No instructions yet.
          </p>
        ) : (
          <ol className="mt-4 space-y-3">
            {steps.map((step, index) => (
              <li
                key={`${index}-${step.slice(0, 24)}`}
                className="flex gap-3 rounded-xl border border-border/70 bg-card/60 px-4 py-3"
              >
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                  {index + 1}
                </span>
                <p className="text-sm leading-relaxed text-foreground/90">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </PageShell>
  );
}
