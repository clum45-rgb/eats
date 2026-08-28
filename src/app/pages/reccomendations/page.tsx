import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getInventory } from "@/services/inventoryService";
import { getRecipeMatches } from "@/services/recipeService";
import AddToShoppingListButton from "@/components/shopping-list/AddToShoppingListBtn";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { formatIngredientNeed } from "@/lib/ingredients/formatIngredientNeed";
import Link from "next/link";

type MatchIngredient = {
  ingredient_name: string;
  quantity?: number | null;
  availableQuantity?: number;
};

function IngredientNeedList({
  ingredients,
  inventory,
  emptyClassName,
  itemClassName,
}: {
  ingredients: MatchIngredient[];
  inventory: { name: string; quantity: number }[];
  emptyClassName: string;
  itemClassName: string;
}) {
  if (ingredients.length === 0) {
    return <p className={emptyClassName}>—</p>;
  }

  return (
    <ul className="mt-1 space-y-1">
      {ingredients.map((ingredient, index) => (
        <li
          key={`${ingredient.ingredient_name}-${index}`}
          className={itemClassName}
        >
          {formatIngredientNeed(ingredient, inventory)}
        </li>
      ))}
    </ul>
  );
}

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
        description="Recipes ranked by how well they fit what is in your kitchen. Amounts show have / need."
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
            {inventory.map(
              (item: { name: string; quantity: number; id?: number }, index: number) => (
                <span
                  key={item.id ?? `${item.name}-${index}`}
                  className="rounded-lg bg-secondary px-2.5 py-1 text-sm text-secondary-foreground"
                >
                  {item.quantity} {item.name}
                </span>
              )
            )}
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
                    <Link
                      href={`/pages/recipes/${match.id}`}
                      className="hover:underline"
                    >
                      {match.name}
                    </Link>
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
                  <IngredientNeedList
                    ingredients={match.matched}
                    inventory={inventory}
                    emptyClassName="mt-1 text-sm text-match-foreground"
                    itemClassName="text-sm text-match-foreground"
                  />
                </div>
                <div className="rounded-xl bg-maybe px-3 py-2.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-maybe-foreground/80">
                    Maybe
                  </p>
                  <IngredientNeedList
                    ingredients={match.maybe}
                    inventory={inventory}
                    emptyClassName="mt-1 text-sm text-maybe-foreground"
                    itemClassName="text-sm text-maybe-foreground"
                  />
                </div>
                <div className="rounded-xl bg-missing px-3 py-2.5">
                  <p className="text-xs font-medium uppercase tracking-wide text-missing-foreground/80">
                    Missing
                  </p>
                  <IngredientNeedList
                    ingredients={match.missing}
                    inventory={inventory}
                    emptyClassName="mt-1 text-sm text-missing-foreground"
                    itemClassName="text-sm text-missing-foreground"
                  />
                </div>
              </div>

              {match.missing.length > 0 ? (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <AddToShoppingListButton ingredients={match.missing} />
                  <Link
                    href={`/pages/recipes/${match.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View recipe
                  </Link>
                </div>
              ) : (
                <div className="mt-4">
                  <Link
                    href={`/pages/recipes/${match.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    View recipe
                  </Link>
                </div>
              )}
            </article>
          ))
        )}
      </section>
    </PageShell>
  );
}
