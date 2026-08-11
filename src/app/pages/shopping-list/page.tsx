import { getShoppingList } from "@/services/shoppingListService";
import { getUser } from "@/app/actions/auth";
import { redirect } from "next/navigation";
import PurchaseItemBtn from "@/components/shopping-list/PurchaseItemBtn";
import { PageHeader, PageShell } from "@/components/ui/page-shell";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { clearShoppingList } from "@/app/actions/shopping-list";

export default async function ShoppingListPage() {
  const user = await getUser();
  if (!user) {
    redirect("/pages/signin");
  }

  const shoppingList = await getShoppingList();

  return (
    <PageShell>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader
          className="mb-0"
          title="Shopping list"
          description="Ingredients to pick up for recipes you want to make."
          meta={user.email}
        />
        {shoppingList.length > 0 ? (
          <form action={clearShoppingList} className="shrink-0 animate-rise">
            <Button type="submit" variant="destructive" size="sm">
              Clear all
            </Button>
          </form>
        ) : null}
      </div>

      {shoppingList.length === 0 ? (
        <div className="animate-rise-delay-1 rounded-2xl border border-dashed border-border/80 bg-card/40 px-5 py-12 text-center">
          <p className="text-muted-foreground">No shopping list items yet.</p>
          <Link
            href="/pages/reccomendations"
            className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
          >
            Browse matches
          </Link>
        </div>
      ) : (
        <ul className="animate-rise-delay-1 space-y-2">
          {shoppingList.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-card/60 px-4 py-3"
            >
              <span className="font-medium capitalize text-foreground">
                {item.ingredient_name}
              </span>
              <PurchaseItemBtn id={item.id} />
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
