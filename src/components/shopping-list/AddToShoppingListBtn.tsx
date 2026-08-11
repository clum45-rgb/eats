"use client";

import { addToShoppingList } from "@/app/actions/shopping-list";
import { Button } from "@/components/ui/button";

type Ingredient = {
  ingredient_name: string;
  unit?: string;
};

type Props = {
  ingredients: Ingredient[];
  quantity?: number;
};

export default async function AddToShoppingListButton({ ingredients }: Props) {
  async function handleClick() {
    for (const ingredient of ingredients) {
      await addToShoppingList(ingredient.ingredient_name);
    }

    alert("Added to shopping list!");
  }

  return (
    <Button type="button" onClick={handleClick} variant="secondary">
      Add missing to shopping list
    </Button>
  );
}
