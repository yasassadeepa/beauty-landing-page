import * as React from "react";
import { cn } from "../../lib/utils";

export const Progress: React.FC<{ value: number; className?: string; barClassName?: string }> = ({
  value,
  className,
  barClassName,
}) => {
  const clamped = Math.max(0, Math.min(100, value || 0));
  return (
    <div className={cn("relative h-2 w-full overflow-hidden rounded-full bg-slate-100", className)}>
      <div
        className={cn("h-full rounded-full bg-[#243f2a] transition-all duration-300", barClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};

