import { redirect } from "next/navigation";
import { getUser } from "@/app/actions/auth";
import { getInventory } from "@/services/inventoryService";
import { getRecipes, getRecipeMatches } from "@/services/recipeService";

export default async function RecipesPage() {
    const user = await getUser();

    if (!user) {
      redirect("/pages/signin");
    }

    const recipes = await getRecipes();
    const matches = await getRecipeMatches();
    const inventory = await getInventory();

    return (
      <div>
        <h1 className="text-4xl font-bold">Recipes</h1>
        <p>Username: {user.email}</p>

      <h2 className="text-2xl font-bold">Find a recipe to make with your ingredients.</h2>

      <div>
        {recipes.map((recipe) => (
          <div key={recipe.id}>
            <h2 className="text-xl font-bold">{recipe.name}</h2>
            <p className="text-sm text-gray-500">{recipe.description}</p>
            <ul className="text-sm text-gray-500">{recipe.recipe_ingredients.map((ingredient: any) => ingredient.ingredient_name).join(", ")}</ul>
          </div>
        ))}
      </div>
        
      <h2 className="text-2xl font-bold">Matching Recipes</h2>
      <div>
        {matches.map((match) => (
          <div key={match.id}>
            <h2 className="text-xl font-bold">{match.name}</h2>
            <p className="text-sm text-gray-500">{match.description}</p>
            <ul className="text-sm text-gray-500">{match.recipe_ingredients.map((ingredient: any) => ingredient.ingredient_name).join(", ")}</ul>
            <p className="text-sm text-gray-500">Score: {match.score}</p>
          </div>
        ))}
      </div>

      <div>
        <h2> My Inventory</h2>
        <ul className="text-sm text-gray-500">{inventory.map((item: any) => item.name).join(", ")}</ul>
      </div>
    </div>
    );
  }