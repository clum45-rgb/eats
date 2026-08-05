import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col gap-4 p-10">
      <h1 className="text-4xl font-bold">Eats 🍳</h1>

      <p>Scan your fridge and discover what you can make.</p>

      <Link href="/scan">Scan Fridge</Link>

      <Link href="/inventory">View Inventory</Link>

      <Link href="/recipes">Find Recipes</Link>
    </main>
  );
}