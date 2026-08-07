import { getShoppingList } from "@/services/shoppingListService";
import { getUser } from "@/app/actions/auth";
import { redirect } from "next/navigation";

export default async function ShoppingListPage() {
  const user = await getUser();
  if (!user) {
    redirect("/pages/signin");
  }

  const shoppingList = await getShoppingList();

  return (
    <div>
      <h1>Shopping List</h1>
      {shoppingList.length === 0 ? (
        <p>No shopping list items yet</p>
      ) : (
        <ul>
          {shoppingList.map((item) => (
            <li key={item.id}>{item.ingredient_name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
