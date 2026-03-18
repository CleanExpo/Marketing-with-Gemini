import { cn } from "@/lib/utils";
import React from "react";

export function GlassCard({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      className={cn(
        "rounded-2xl border p-6 shadow-2xl transition-all duration-300",
        className
      )}
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border)",
      }}
      {...props}
    >
      {children}
    </div>
  );
}
