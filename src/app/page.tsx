import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col gap-4 p-10">
      <h1 className="text-4xl font-bold">Eats 🍳</h1>

      <p>Scan your fridge and discover what you can make.</p>

      <Link href="/pages/scan">Scan Fridge</Link>

      <Link href="/pages/inventory">View Inventory</Link>

      <Link href="/pages/recipes">Find Recipes</Link>

      <Link href="/pages/reccomendations">View Reccomendations</Link>

      <Link href="/pages/signup">Signup</Link>
      
      <Link href="/pages/signin">Signin</Link>

      <Link href="/pages/shopping-list">View Shopping List</Link>
    </main>
  );
}