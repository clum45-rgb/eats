import Link from "next/link";
import { Camera, Package, Sparkles, ShoppingCart } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const actions = [
  {
    href: "/pages/scan",
    label: "Scan fridge",
    description: "Photograph what you have",
    icon: Camera,
  },
  {
    href: "/pages/reccomendations",
    label: "See matches",
    description: "Recipes you can cook now",
    icon: Sparkles,
  },
  {
    href: "/pages/inventory",
    label: "Inventory",
    description: "Manage your ingredients",
    icon: Package,
  },
  {
    href: "/pages/shopping-list",
    label: "Shopping list",
    description: "Fill the gaps",
    icon: ShoppingCart,
  },
];

export default function Home() {
  return (
    <main className="relative flex flex-col">
      <section className="relative mx-auto flex min-h-[calc(100vh-4.5rem)] w-full max-w-5xl flex-col justify-center px-5 py-16 sm:px-8">
        <div className="pointer-events-none absolute inset-x-0 top-1/4 -z-10 mx-auto h-64 w-64 rounded-full bg-accent/40 blur-3xl sm:h-80 sm:w-80" />
        <div className="max-w-2xl">
          <p className="animate-rise font-display text-6xl font-semibold tracking-tight text-foreground sm:text-7xl md:text-8xl">
            Eats
          </p>
          <h1 className="animate-rise-delay-1 mt-4 max-w-xl font-display text-2xl font-medium leading-snug tracking-tight text-foreground/90 sm:text-3xl">
            Scan your fridge and discover what you can make.
          </h1>
          <p className="animate-rise-delay-2 mt-4 max-w-md text-base text-muted-foreground sm:text-lg">
            Turn what&apos;s already in your kitchen into tonight&apos;s dinner.
          </p>

          <div className="animate-rise-delay-3 mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/pages/scan"
              className={cn(buttonVariants({ size: "lg" }), "px-5")}
            >
              <Camera className="size-4" />
              Scan fridge
            </Link>
            <Link
              href="/pages/reccomendations"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              View matches
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl border-t border-border/60 px-5 py-14 sm:px-8 sm:py-16">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          Where to next
        </h2>
        <p className="mt-2 max-w-lg text-muted-foreground">
          Jump into any part of your kitchen workflow.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className={cn(
                  "group flex flex-col gap-3 rounded-2xl border border-border/80 bg-card/50 p-4 transition-[transform,background-color,border-color] duration-200",
                  "hover:-translate-y-0.5 hover:border-primary/25 hover:bg-card"
                )}
              >
                <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-4" />
                </span>
                <span>
                  <span className="block font-medium text-foreground">
                    {action.label}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {action.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
