import { cn } from "@/lib/utils";

type PageShellProps = {
  children: React.ReactNode;
  className?: string;
  narrow?: boolean;
};

export function PageShell({ children, className, narrow }: PageShellProps) {
  return (
    <main
      className={cn(
        "mx-auto w-full flex-1 px-5 py-8 sm:px-8 sm:py-10",
        narrow ? "max-w-lg" : "max-w-5xl",
        className
      )}
    >
      {children}
    </main>
  );
}

type PageHeaderProps = {
  title: string;
  description?: string;
  meta?: React.ReactNode;
  className?: string;
};

export function PageHeader({
  title,
  description,
  meta,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("mb-8 space-y-2 animate-rise", className)}>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h1>
      {description ? (
        <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}
      {meta ? (
        <p className="text-sm text-muted-foreground/80">{meta}</p>
      ) : null}
    </header>
  );
}
