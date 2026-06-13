"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:    string;
  error?:    string;
  hint?:     string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-medium text-content-secondary"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-content-muted">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full h-10 bg-surface-interactive border border-border-default rounded-lg",
              "text-sm text-content-primary placeholder:text-content-muted",
              "px-3 transition-all duration-150",
              "focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "autofill:bg-surface-interactive",
              leftIcon  && "pl-9",
              rightIcon && "pr-9",
              error     && "border-danger focus:border-danger focus:ring-danger/30",
              className
            )}
            {...props}
          />

          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-content-muted">
              {rightIcon}
            </div>
          )}
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}
        {hint && !error && <p className="text-xs text-content-muted">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
