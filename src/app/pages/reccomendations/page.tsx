import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getInventory } from "@/services/inventoryService";
import { getRecipeMatches } from "@/services/recipeService";
import AddToShoppingListButton from "@/components/shopping-list/AddToShoppingListBtn";
import { PageHeader, PageShell } from "@/components/ui/page-shell";

export default async function RecommendationsPage() {
  const user = await getUser();

  if (!user) {
    redirect("/pages/signin");
  }

  const matches = await getRecipeMatches();
  const inventory = await getInventory();

  return (
    <PageShell>
      <PageHeader
        title="Matches"
        description="Recipes ranked by how well they fit what is in your kitchen."
        meta={user.email}
      />

      <section className="animate-rise-delay-1 mb-10">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Your inventory
        </h2>
        {inventory.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Inventory is empty — scan or add ingredients to get better matches.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {inventory.map((item: { name: string; id?: number }, index: number) => (
              <span
                key={item.id ?? `${item.name}-${index}`}
                className="rounded-lg bg-secondary px-2.5 py-1 text-sm text-secondary-foreground"
              >
                {item.name}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="animate-rise-delay-2 space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Matching recipes
        </h2>

        {matches.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border/80 bg-card/40 px-5 py-10 text-center text-muted-foreground">
            No matching recipes yet.
          </p>
        ) : (
          matches.map((match) => (
            <article
              key={match.id}
              className="rounded-2xl border border-border/70 bg-card/70 p-5 transition-colors hover:bg-card"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-semibold tracking-tight">
                    {match.name}
                  </h3>
                  {match.description ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {match.description}
                    </p>
                  ) : null}
                </div>
                <span className="shrink-0 rounded-lg bg-primary/10 px-2.5 py-1 text-sm font-medium text-primary">
                  Score {match.score}
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-match px-3 py-2.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-match-foreground/80">
                    Matched
                  </p>
                  <p className="mt-1 text-sm text-match-foreground">
                    {match.matched.length
                      ? match.matched
                          .map(
                            (ingredient: { ingredient_name: string }) =>
                              ingredient.ingredient_name
                          )
                          .join(", ")
                      : "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-maybe px-3 py-2.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-maybe-foreground/80">
                    Maybe
                  </p>
                  <p className="mt-1 text-sm text-maybe-foreground">
                    {match.maybe.length
                      ? match.maybe
                          .map(
                            (ingredient: { ingredient_name: string }) =>
                              ingredient.ingredient_name
                          )
                          .join(", ")
                      : "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-missing px-3 py-2.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-missing-foreground/80">
                    Missing
                  </p>
                  <p className="mt-1 text-sm text-missing-foreground">
                    {match.missing.length
                      ? match.missing
                          .map(
                            (ingredient: { ingredient_name: string }) =>
                              ingredient.ingredient_name
                          )
                          .join(", ")
                      : "—"}
                  </p>
                </div>
              </div>

              {match.missing.length > 0 ? (
                <div className="mt-4">
                  <AddToShoppingListButton ingredients={match.missing} />
                </div>
              ) : null}
            </article>
          ))
        )}
      </section>
    </PageShell>
  );
}
