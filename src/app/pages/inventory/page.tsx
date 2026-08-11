import { redirect } from "next/navigation";
import {
  addIngredientAction,
  clearInventory,
  deleteIngredient,
  getIngredients,
} from "../../actions/inventory";
import { getUser } from "../../actions/auth";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default async function InventoryPage() {
  const ingredients = await getIngredients();
  const user = await getUser();

  if (!user) {
    redirect("/pages/signin");
  }

  return (
    <PageShell>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          className="mb-0"
          title="Inventory"
          description="Everything currently in your kitchen."
          meta={user.email}
        />
        {ingredients.length > 0 ? (
          <form action={clearInventory} className="shrink-0 animate-rise">
            <Button type="submit" variant="destructive" size="sm">
              Clear all
            </Button>
          </form>
        ) : null}
      </div>

      <form
        action={addIngredientAction}
        className="animate-rise-delay-1 mb-8 flex flex-col gap-3 rounded-2xl border border-border/80 bg-card/70 p-4 sm:flex-row sm:items-end"
      >
        <label className="min-w-0 flex-1 space-y-1.5 text-sm">
          <span className="font-medium">Name</span>
          <Input name="name" placeholder="Eggs" required />
        </label>
        <label className="w-full space-y-1.5 text-sm sm:w-28">
          <span className="font-medium">Qty</span>
          <Input name="quantity" placeholder="12" />
        </label>
        <label className="w-full space-y-1.5 text-sm sm:w-28">
          <span className="font-medium">Unit</span>
          <Input name="unit" placeholder="count" />
        </label>
        <Button type="submit" className="sm:mb-0">
          Add
        </Button>
      </form>

      <div className="animate-rise-delay-2 space-y-2">
        {ingredients.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border/80 bg-card/40 px-5 py-10 text-center text-muted-foreground">
            No ingredients yet. Add some above or scan your fridge.
          </p>
        ) : (
          ingredients.map((ingredient) => (
            <div
              key={ingredient.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/60 px-4 py-3 transition-colors hover:bg-card"
            >
              <div className="min-w-0">
                <p className="font-medium capitalize text-foreground">
                  {ingredient.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {ingredient.quantity} {ingredient.unit}
                </p>
              </div>

              <form
                action={async () => {
                  "use server";
                  await deleteIngredient(ingredient.id);
                }}
              >
                <Button type="submit" variant="destructive" size="sm">
                  Delete
                </Button>
              </form>
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}
