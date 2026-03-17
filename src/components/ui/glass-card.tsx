import { cn } from "@/lib/utils";
import React from "react";

export function GlassCard({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      className={cn("rounded-2xl border border-white/5 bg-white/5 backdrop-blur-xl p-6 shadow-2xl transition-all duration-300", className)}
      {...props}
    >
      {children}
    </div>
  );
}
