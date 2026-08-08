import { redirect } from "next/navigation";
import { addIngredientAction, deleteIngredient, getIngredients } from "../../actions/inventory";
import { getUser } from "../../actions/auth";

export default async function InventoryPage() {
    const ingredients = await getIngredients();
    const user = await getUser();

    if (!user) {
      redirect("/pages/signin");
    }

  return (
    <main className="p-10">
      <h1 className="mb-4 text-3xl font-bold">
        Inventory
      </h1>
      <p>Username: {user.email}</p>
      <form action={addIngredientAction}>
        <input name="name" placeholder="Eggs" />

        <input
            name="quantity"
            placeholder="12"
        />

        <input
            name="unit"
            placeholder="count"
        />

        <button type="submit">
            Add
        </button>
    </form>

      <div className="mt-6">
        {ingredients.map((ingredient) => (
          <div key={ingredient.id} className="flex items-center gap-3">
            <p>
              {ingredient.name} {ingredient.quantity} {ingredient.unit}
            </p>

            <form
              action={async () => {
                "use server";
                await deleteIngredient(ingredient.id);
              }}
            >
              <button type="submit" className="text-red-600">
                Delete
              </button>
            </form>
          </div>
        ))}
      </div>
    </main>
  );
}