import { addIngredient, getIngredients } from "../actions/inventory";

export default async function InventoryPage() {
    const ingredients = await getIngredients();
  return (
    <main className="p-10">
      <h1 className="mb-4 text-3xl font-bold">
        Inventory
      </h1>

      <form action={addIngredient}>
        <input
          name="name"
          placeholder="Eggs"
          className="rounded border p-2"
        />

        <button
          type="submit"
          className="ml-2 rounded bg-black px-4 py-2 text-white"
        >
          Add
        </button>
      </form>

      <div className="mt-6">
        {ingredients.map((ingredient) => (
          <p key={ingredient.id}>
            {ingredient.name}
          </p>
        ))}
      </div>
    </main>
  );
}