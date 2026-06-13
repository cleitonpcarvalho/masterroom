import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

interface AvatarProps {
  src?:       string | null;
  name?:      string | null;
  size?:      AvatarSize;
  className?: string;
  onClick?:   () => void;
}

const sizes: Record<AvatarSize, { wrapper: string; text: string; px: number }> = {
  xs: { wrapper: "w-6 h-6",  text: "text-[9px]",  px: 24  },
  sm: { wrapper: "w-8 h-8",  text: "text-xs",      px: 32  },
  md: { wrapper: "w-10 h-10", text: "text-sm",     px: 40  },
  lg: { wrapper: "w-12 h-12", text: "text-base",   px: 48  },
  xl: { wrapper: "w-16 h-16", text: "text-xl",     px: 64  },
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function Avatar({ src, name, size = "md", className, onClick }: AvatarProps) {
  const { wrapper, text, px } = sizes[size];

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative flex items-center justify-center rounded-full overflow-hidden shrink-0",
        "bg-gradient-primary select-none",
        wrapper,
        onClick && "cursor-pointer ring-2 ring-transparent hover:ring-primary/50 transition-all duration-150",
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={name ?? "avatar"}
          fill
          className="object-cover"
          sizes={`${px}px`}
        />
      ) : (
        <span className={cn("font-semibold text-white", text)}>
          {name ? getInitials(name) : "?"}
        </span>
      )}
    </div>
  );
}
