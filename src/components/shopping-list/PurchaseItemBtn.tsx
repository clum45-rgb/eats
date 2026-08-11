"use client";

import { purchaseIngredient } from "@/app/actions/shopping-list";
import { Button } from "@/components/ui/button";

type Props = {
  id: number;
};

export default function PurchaseItemBtn({ id }: Props) {
  async function handleClick() {
    await purchaseIngredient(id);
    window.location.reload();
    alert("Ingredient purchased successfully");
  }

  return (
    <Button type="button" size="sm" onClick={handleClick}>
      Purchase
    </Button>
  );
}
