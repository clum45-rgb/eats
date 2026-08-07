import { getShoppingList } from "@/services/shoppingListService";
import { getUser } from "@/app/actions/auth";
import { redirect } from "next/navigation";

export default async function ShoppingListPage() {
    const user = await getUser();
    if (!user) {
        redirect("/pages/signin");
    }
    const shoppingList = await getShoppingList();
    if (!shoppingList) {
        return <div>No shopping list found</div>;
    }
    return (
        <div>
            <h1>Shopping List</h1>
            <ul>
                {shoppingList.map((item) => (
                    <li key={item.id}>{item.ingredient}</li>
                ))}
            </ul>

        </div>
    )
}