import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getRecipes } from "@/services/recipeService";

export default async function RecipesPage() {
  const user = await getUser();

  if (!user) {
    redirect("/pages/signin");
  }

  const recipes = await getRecipes();

  return (
    <div>
      <h1 className="text-4xl font-bold">Recipes</h1>
      <p>Username: {user.email}</p>

      <h2 className="text-2xl font-bold">
        Find a recipe to make with your ingredients.
      </h2>

      <div>
        {recipes.map((recipe) => (
          <div key={recipe.id}>
            <h2 className="text-xl font-bold">{recipe.name}</h2>
            <p className="text-sm text-gray-500">{recipe.description}</p>
            <ul className="text-sm text-gray-500">
              {recipe.recipe_ingredients
                .map(
                  (ingredient: { ingredient_name: string }) =>
                    ingredient.ingredient_name
                )
                .join(", ")}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
