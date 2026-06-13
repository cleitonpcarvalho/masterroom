import { cn } from "@/lib/utils/cn";

export type BadgeVariant = "primary" | "secondary" | "success" | "warning" | "danger" | "neutral";
export type BadgeSize    = "sm" | "md";

interface BadgeProps {
  variant?: BadgeVariant;
  size?:    BadgeSize;
  dot?:     boolean;
  className?: string;
  children: React.ReactNode;
}

const variants: Record<BadgeVariant, string> = {
  primary:   "bg-primary/15 text-tertiary border border-primary/20",
  secondary: "bg-secondary/15 text-secondary-300 border border-secondary/20",
  success:   "bg-success/15 text-green-400 border border-success/20",
  warning:   "bg-warning/15 text-yellow-400 border border-warning/20",
  danger:    "bg-danger/15 text-red-400 border border-danger/20",
  neutral:   "bg-surface-elevated text-content-secondary border border-border-default",
};

const sizes: Record<BadgeSize, string> = {
  sm: "text-[10px] px-2 py-0.5 gap-1",
  md: "text-xs    px-2.5 py-1 gap-1.5",
};

const dotVariants: Record<BadgeVariant, string> = {
  primary:   "bg-primary",
  secondary: "bg-secondary",
  success:   "bg-success",
  warning:   "bg-warning",
  danger:    "bg-danger",
  neutral:   "bg-content-muted",
};

export function Badge({
  variant  = "neutral",
  size     = "md",
  dot      = false,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn("inline-block w-1.5 h-1.5 rounded-full", dotVariants[variant])}
        />
      )}
      {children}
    </span>
  );
}
