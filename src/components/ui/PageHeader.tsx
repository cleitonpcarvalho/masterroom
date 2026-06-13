import { cn } from "@/lib/utils/cn";

interface PageHeaderProps {
  title:       string;
  description?: string;
  actions?:    React.ReactNode;
  className?:  string;
}

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4 mb-8", className)}>
      <div className="space-y-1">
        <h1 className="text-heading-md">{title}</h1>
        {description && (
          <p className="text-sm text-content-secondary">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
}

export function SectionTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cn("text-heading-sm mb-4", className)}>{children}</h2>
  );
}
