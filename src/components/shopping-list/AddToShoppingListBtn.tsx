"use client";

import { addToShoppingList } from "@/app/actions/shopping-list";

type Ingredient = {
  ingredient_name: string;
  quantity?: number;
  unit?: string;
};

type Props = {
  ingredients: Ingredient[];
};

export default function AddToShoppingListButton({ ingredients }: Props) {
  async function handleClick() {
    for (const ingredient of ingredients) {
      await addToShoppingList(ingredient.ingredient_name);
    }

    alert("Added to shopping list!");
  }

  return (
    <button
      onClick={handleClick}
      className="rounded bg-black px-4 py-2 text-white"
    >
      Add to shopping list
    </button>
  );
}
