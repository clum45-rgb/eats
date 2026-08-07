"use client";

import { purchaseIngredient } from "@/app/actions/shopping-list";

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
        <button
        className="rounded bg-black px-4 py-2 text-white"
        onClick={handleClick}
        >
            Purchase
        </button>

    )
}