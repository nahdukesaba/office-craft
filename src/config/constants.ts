import type { BookingStatus } from "@/types";

export const BOOKING_TIME_STEP_MIN = 30;

export const STATUS_COLOR: Record<BookingStatus, string> = {
  pending: "bg-chart-5/15 text-chart-5-text border-chart-5/30",
  approved: "bg-chart-2/15 text-chart-2-text border-chart-2/30",
  in_use: "bg-chart-1/15 text-chart-1-text border-chart-1/30",
  finished: "bg-chart-3/15 text-chart-3-text border-chart-3/30",
  rejected: "bg-destructive/15 text-destructive-text border-destructive/30",
  completed: "bg-chart-4/15 text-chart-4-text border-chart-4/30",
  cancelled: "bg-muted text-muted-foreground border-border",
  needs_revision: "bg-chart-1/15 text-chart-1-text border-chart-1/30",
  closed: "bg-chart-4/15 text-chart-4-text border-chart-4/30",
};

/** Chart fills matching the status badge colors; revision gets a tint so it differs from in use. */
export const STATUS_CHART_COLOR: Record<BookingStatus, string> = {
  pending: "var(--chart-5)",
  approved: "var(--chart-2)",
  in_use: "var(--chart-1)",
  finished: "var(--chart-3)",
  rejected: "var(--destructive)",
  completed: "var(--chart-4)",
  cancelled: "var(--muted-foreground)",
  needs_revision: "color-mix(in oklch, var(--chart-1) 55%, var(--background))",
  closed: "var(--chart-4)",
};

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  in_use: "In Use",
  finished: "Finished",
  rejected: "Rejected",
  completed: "Completed",
  cancelled: "Cancelled",
  needs_revision: "Needs Revision",
  closed: "Closed",
};
