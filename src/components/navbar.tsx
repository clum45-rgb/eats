import Link from "next/link";
import { getUser } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/pages/scan", label: "Scan" },
  { href: "/pages/inventory", label: "Inventory" },
  { href: "/pages/recipes", label: "Recipes" },
  { href: "/pages/reccomendations", label: "Matches" },
  { href: "/pages/shopping-list", label: "Shopping" },
];

export async function Navbar() {
  const user = await getUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/75 backdrop-blur-md">
      <nav className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            className="font-display text-xl font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
          >
            Eats
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors",
                  "hover:bg-accent/60 hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 text-sm">
          {user ? (
            <span className="max-w-[10rem] truncate text-muted-foreground sm:max-w-xs">
              {user.email}
            </span>
          ) : (
            <>
              <Link
                href="/pages/signin"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                Sign in
              </Link>
              <Link
                href="/pages/signup"
                className="rounded-xl bg-primary px-3 py-1.5 font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>

      <div className="flex gap-1 overflow-x-auto border-t border-border/50 px-5 py-2 md:hidden sm:px-8">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="shrink-0 rounded-lg px-2.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
