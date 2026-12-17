import { Slot } from "@radix-ui/react-slot";
import type React from "react";
import { cn } from "../../lib/utils.js";

export interface CardProps extends React.ComponentProps<"div"> {
  asChild?: boolean;
}

export function Card({ className, asChild = false, ...props }: CardProps): React.JSX.Element {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-slot="card"
      className={cn(
        "rounded-xl border border-zinc-200/80 bg-white text-zinc-900 shadow-xs dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:text-zinc-100",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: React.ComponentProps<"div">): React.JSX.Element {
  return (
    <div
      data-slot="card-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.ComponentProps<"h3">): React.JSX.Element {
  return (
    <h3
      data-slot="card-title"
      className={cn("text-sm leading-none font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.ComponentProps<"p">): React.JSX.Element {
  return (
    <p
      data-slot="card-description"
      className={cn("text-xs text-zinc-500 dark:text-zinc-400", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: React.ComponentProps<"div">): React.JSX.Element {
  return <div data-slot="card-content" className={cn("px-4 pb-4", className)} {...props} />;
}
