import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { PageShell } from "@/components/ui/page-shell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <PageShell narrow className="flex flex-col justify-center py-16">
      <div className="animate-rise space-y-8">
        <div className="space-y-2 text-center">
          <p className="font-display text-4xl font-semibold tracking-tight">
            Eats
          </p>
          <h1 className="text-xl font-medium text-foreground">Welcome back</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to manage your kitchen.
          </p>
        </div>

        <form
          action={signIn}
          className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card/70 p-6"
        >
          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Email</span>
            <Input name="email" type="email" placeholder="you@example.com" required />
          </label>

          <label className="space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Password</span>
            <Input name="password" type="password" placeholder="Password" required />
          </label>

          <Button type="submit" className="mt-2 w-full" size="lg">
            Sign in
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link
            href="/pages/signup"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
