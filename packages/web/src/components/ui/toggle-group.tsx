import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import type React from "react";
import { cn } from "../../lib/utils.js";

export function ToggleGroup({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root>): React.JSX.Element {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      className={cn("flex flex-wrap items-center gap-1.5", className)}
      {...props}
    />
  );
}

export function ToggleGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>): React.JSX.Element {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "cursor-pointer rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-600 transition outline-none hover:bg-zinc-100 hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400/60 data-[state=on]:border-zinc-900 data-[state=on]:bg-zinc-900 data-[state=on]:font-medium data-[state=on]:text-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:data-[state=on]:border-zinc-100 dark:data-[state=on]:bg-zinc-100 dark:data-[state=on]:text-zinc-900",
        className,
      )}
      {...props}
    />
  );
}
