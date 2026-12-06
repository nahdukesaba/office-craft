import { colorForResource } from "@/lib/colors";
import { cn } from "@/lib/utils";
import type { Resource } from "@/types";

/** Small color indicator for an asset's type, as used in the calendar. */
export function ResourceColorDot({
  resource,
  className,
}: {
  resource?: Resource;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-block size-2.5 shrink-0 rounded-full", className)}
      style={{ background: colorForResource(resource) }}
    />
  );
}
