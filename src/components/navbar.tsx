import Link from "next/link";
import { getUser } from "@/app/actions/auth";

export async function Navbar() {
  const user = await getUser();

  return (
    <header className="border-b border-border bg-background">
      <nav className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Eats
        </Link>

        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <span className="text-muted-foreground">{user.email}</span>
          ) : (
            <>
              <Link href="/pages/signin" className="hover:underline">
                Sign in
              </Link>
              <Link href="/pages/signup" className="hover:underline">
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
