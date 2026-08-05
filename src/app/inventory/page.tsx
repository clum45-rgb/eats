import { addIngredient, getIngredients } from "../actions/inventory";

export default async function InventoryPage() {
    const ingredients = await getIngredients();
  return (
    <main className="p-10">
      <h1 className="mb-4 text-3xl font-bold">
        Inventory
      </h1>

      <form action={addIngredient}>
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
          <p key={ingredient.id}>
            {ingredient.name} {ingredient.quantity} {ingredient.unit}
          </p>
        ))}
      </div>
    </main>
  );
}