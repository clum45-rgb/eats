import { addIngredient } from "../actions/inventory";

export default function InventoryPage() {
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
    </main>
  );
}