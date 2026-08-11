import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getInventory } from "@/services/inventoryService";
import { getRecipeMatches } from "@/services/recipeService";
import AddToShoppingListButton from "@/components/shopping-list/AddToShoppingListBtn";

export default async function RecommendationsPage() {
  const user = await getUser();

  if (!user) {
    redirect("/pages/signin");
  }

  const matches = await getRecipeMatches();
  const inventory = await getInventory();

  return (
    <div>
      <h1 className="text-4xl font-bold">Recommendations</h1>
      <p>Username: {user.email}</p>

      <h2 className="text-2xl font-bold">
        Recipes you can make with your ingredients.
      </h2>

      <div>
        <h2>My Inventory</h2>
        <ul className="text-sm text-gray-500">
          {inventory.map((item: { name: string }) => item.name).join(", ")}
        </ul>
      </div>

      <h2 className="text-2xl font-bold">Matching Recipes</h2>
      <div>
        {matches.map((match) => (
          <div key={match.id}>
            <h2 className="text-xl font-bold">{match.name}</h2>
            <p className="text-sm text-gray-500">{match.description}</p>
            <div className="text-sm text-green-500">
              <h3 className="text-lg font-bold">Matched</h3>
              {match.matched
                .map(
                  (ingredient: { ingredient_name: string }) =>
                    ingredient.ingredient_name
                )
                .join(", ")}
            </div>
            <div className="text-sm text-yellow-500">
              <h3 className="text-lg font-bold">Maybe</h3>
              {match.maybe
                .map(
                  (ingredient: { ingredient_name: string }) =>
                    ingredient.ingredient_name
                )
                .join(", ")}
            </div>
            <div className="text-sm text-red-500">
              <h3 className="text-lg font-bold">Missing</h3>
              {match.missing
                .map(
                  (ingredient: { ingredient_name: string }) =>
                    ingredient.ingredient_name
                )
                .join(", ")}
              <AddToShoppingListButton ingredients={match.missing} />
            </div>
            <p className="text-sm text-blue-500">Score: {match.score}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
