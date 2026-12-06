import {
  addDays,
  addMonths,
  addWeeks,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
  subWeeks,
} from "date-fns";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Booking, ResourceType } from "@/types";
import { cn } from "@/lib/utils";
import { colorForResource, RESOURCE_TYPE_COLOR, RESOURCE_TYPE_ICON } from "@/lib/colors";
import { useT } from "@/i18n/LanguageProvider";
import {
  calendarDateKey,
  isJakartaCalendarToday,
  jakartaCalendarToday,
  MONDAY_WEEK_OPTIONS,
  parseCalendarDate,
} from "@/lib/calendarDate";
import { BookingDetailsDialog } from "./BookingDetailsDialog";

type View = "month" | "week";

function minsFromTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function statusStyle(status: Booking["status"]) {
  if (status === "pending") return { opacity: 0.85, borderStyle: "dashed" as const };
  if (status === "in_use") return { opacity: 1, borderStyle: "double" as const };
  return { opacity: 1, borderStyle: "solid" as const };
}

export function CalendarView({
  bookings,
  onMonthChange,
}: {
  bookings: Booking[];
  onMonthChange?: (year: number, month: number) => void;
}) {
  const [view, setView] = useState<View>("month");
  const [cursor, setCursor] = useState(jakartaCalendarToday);
  const [selected, setSelected] = useState<Booking | null>(null);

  useEffect(() => {
    onMonthChange?.(cursor.getFullYear(), cursor.getMonth() + 1);
  }, [cursor, onMonthChange]);

  function shift(dir: -1 | 1) {
    if (view === "month") setCursor((c) => (dir > 0 ? addMonths(c, 1) : subMonths(c, 1)));
    else setCursor((c) => (dir > 0 ? addWeeks(c, 1) : subWeeks(c, 1)));
  }

  const title =
    view === "month"
      ? format(cursor, "MMMM yyyy")
      : `Week of ${format(startOfWeek(cursor, MONDAY_WEEK_OPTIONS), "MMM d, yyyy")}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card p-3">
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Button size="icon" variant="ghost" aria-label="Previous" onClick={() => shift(-1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <h2
            aria-live="polite"
            className="min-w-0 flex-1 truncate text-center font-semibold sm:min-w-44 sm:flex-none"
          >
            {title}
          </h2>
          <Button size="icon" variant="ghost" aria-label="Next" onClick={() => shift(1)}>
            <ChevronRight className="size-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setCursor(jakartaCalendarToday())}>
            Today
          </Button>
        </div>
        <div className="inline-flex rounded-md border border-border bg-background p-0.5">
          {(["month", "week"] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "rounded px-3 py-1 text-xs font-medium capitalize transition-colors",
                view === v
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {view === "month" ? (
        <MonthGrid cursor={cursor} bookings={bookings} onSelect={setSelected} />
      ) : (
        <WeekGrid cursor={cursor} bookings={bookings} onSelect={setSelected} />
      )}

      <Legend />

      <BookingDetailsDialog
        booking={selected}
        open={!!selected}
        onOpenChange={(v) => !v && setSelected(null)}
      />
    </div>
  );
}

function MonthGrid({
  cursor,
  bookings,
  onSelect,
}: {
  cursor: Date;
  bookings: Booking[];
  onSelect: (b: Booking) => void;
}) {
  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), MONDAY_WEEK_OPTIONS);
    const end = endOfWeek(endOfMonth(cursor), MONDAY_WEEK_OPTIONS);
    const out: Date[] = [];
    for (let d = start; d <= end; d = addDays(d, 1)) out.push(d);
    return out;
  }, [cursor]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, Booking[]>();
    bookings.forEach((b) => {
      const start = parseCalendarDate(b.date);
      const end = b.endDate ? parseCalendarDate(b.endDate) : start;
      for (let d = start; d <= end; d = addDays(d, 1)) {
        const key = calendarDateKey(d);
        const list = map.get(key) ?? [];
        list.push(b);
        map.set(key, list);
      }
    });
    map.forEach((v) => v.sort((a, b) => a.startTime.localeCompare(b.startTime)));
    return map;
  }, [bookings]);

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="grid grid-cols-7 border-b border-border bg-muted text-center text-xs font-medium text-muted-foreground">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="p-2">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((d) => {
          const key = calendarDateKey(d);
          const events = eventsByDay.get(key) ?? [];
          const muted = !isSameMonth(d, cursor);
          return (
            <div
              key={key}
              className={cn(
                "min-h-28 border-b border-r border-border p-1.5 text-xs",
                muted && "bg-muted/30 text-muted-foreground",
              )}
            >
              <div
                className={cn(
                  "mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[11px]",
                  isJakartaCalendarToday(d) && "bg-primary text-primary-foreground font-semibold",
                )}
              >
                {format(d, "d")}
              </div>
              <div className="space-y-1">
                {events.slice(0, 3).map((e) => {
                  const color = colorForResource(e.resource);
                  const s = statusStyle(e.status);
                  const TypeIcon = e.resource ? RESOURCE_TYPE_ICON[e.resource.type] : undefined;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => onSelect(e)}
                      style={{
                        background: e.status === "pending" ? "transparent" : color,
                        borderColor: color,
                        color: e.status === "pending" ? "var(--foreground)" : "#fff",
                        borderStyle: s.borderStyle,
                        opacity: s.opacity,
                      }}
                      className="block min-h-6 w-full truncate rounded border px-0.5 text-left sm:px-1 text-[10px] leading-[22px] transition-[filter] hover:brightness-110"
                      title={`${e.resource?.name ?? ""} · ${e.startTime}-${e.endTime} · ${e.user?.fullName ?? ""}`}
                    >
                      {TypeIcon && (
                        <TypeIcon aria-hidden className="mr-0.5 inline size-3 align-[-2px]" />
                      )}
                      <span className="font-medium tabular-nums">{e.startTime}</span>
                      {/* Phone cells only fit the time; color still identifies the resource. */}
                      <span className="sr-only sm:not-sr-only">
                        {" "}
                        {e.resource?.name ?? "Booking"}
                      </span>
                      {e.user?.fullName && (
                        <span className="sr-only opacity-80 sm:not-sr-only">
                          {" "}
                          · {e.user.fullName.split(" ")[0]}
                        </span>
                      )}
                    </button>
                  );
                })}
                {events.length > 3 && (
                  <div className="text-[10px] text-muted-foreground">+{events.length - 3} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeekGrid({
  cursor,
  bookings,
  onSelect,
}: {
  cursor: Date;
  bookings: Booking[];
  onSelect: (b: Booking) => void;
}) {
  const HOUR_HEIGHT = 48;
  const START_HOUR = 7;
  const END_HOUR = 21;
  const hours = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

  const days = useMemo(() => {
    const start = startOfWeek(cursor, MONDAY_WEEK_OPTIONS);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [cursor]);

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <div className="min-w-[720px]">
        <div className="grid" style={{ gridTemplateColumns: "60px repeat(7, minmax(0,1fr))" }}>
          <div className="border-b border-r border-border bg-muted" />
          {days.map((d) => (
            <div
              key={calendarDateKey(d)}
              className={cn(
                "border-b border-r border-border bg-muted p-2 text-center text-xs",
                isJakartaCalendarToday(d) && "bg-primary/10 font-semibold text-primary",
              )}
            >
              <div>{format(d, "EEE")}</div>
              <div className="text-sm">{format(d, "d")}</div>
            </div>
          ))}
        </div>
        <div className="grid" style={{ gridTemplateColumns: "60px repeat(7, minmax(0,1fr))" }}>
          <div>
            {hours.map((h) => (
              <div
                key={h}
                className="border-b border-r border-border pr-1 text-right text-[10px] text-muted-foreground"
                style={{ height: HOUR_HEIGHT }}
              >
                {h.toString().padStart(2, "0")}:00
              </div>
            ))}
          </div>
          {days.map((d) => {
            const key = calendarDateKey(d);
            const dayEvents = bookings.filter((b) => {
              const end = b.endDate ?? b.date;
              return b.date <= key && key <= end;
            });
            return (
              <div key={key} className="relative border-r border-border">
                {hours.map((h) => (
                  <div key={h} className="border-b border-border" style={{ height: HOUR_HEIGHT }} />
                ))}
                {dayEvents.map((e) => {
                  const top = ((minsFromTime(e.startTime) - START_HOUR * 60) / 60) * HOUR_HEIGHT;
                  const height = Math.max(
                    18,
                    ((minsFromTime(e.endTime) - minsFromTime(e.startTime)) / 60) * HOUR_HEIGHT - 2,
                  );
                  const color = colorForResource(e.resource);
                  const s = statusStyle(e.status);
                  const TypeIcon = e.resource ? RESOURCE_TYPE_ICON[e.resource.type] : undefined;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => onSelect(e)}
                      className="absolute left-1 right-1 overflow-hidden rounded-md border px-1.5 py-1 text-left text-[10px] leading-tight shadow-sm transition-[filter] hover:brightness-110"
                      style={{
                        top,
                        height,
                        background: e.status === "pending" ? "transparent" : color,
                        color: e.status === "pending" ? "var(--foreground)" : "#fff",
                        borderColor: color,
                        borderStyle: s.borderStyle,
                        opacity: s.opacity,
                      }}
                      title={`${e.resource?.name ?? ""} · ${e.startTime}-${e.endTime}`}
                    >
                      <div className="flex items-center gap-1 font-medium">
                        {TypeIcon && <TypeIcon aria-hidden className="size-3 shrink-0" />}
                        <span className="truncate">{e.resource?.name ?? "Booking"}</span>
                      </div>
                      <div className="opacity-90">
                        {e.noReturn ? e.startTime : `${e.startTime}–${e.endTime}`}
                      </div>
                      {e.user?.fullName && <div className="opacity-80">{e.user.fullName}</div>}
                    </button>
                  );
                })}
                {isJakartaCalendarToday(d) && (
                  <div className="pointer-events-none absolute inset-0 bg-primary/[0.03]" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const LEGEND_TYPES: [ResourceType, string][] = [
  ["room", "resource.types.rooms"],
  ["car", "resource.types.cars"],
  ["bike", "resource.types.bikes"],
  ["equipment", "resource.types.equipment"],
];

function Legend() {
  const t = useT();
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-card p-3 text-xs">
      {LEGEND_TYPES.map(([type, label]) => {
        const Icon = RESOURCE_TYPE_ICON[type];
        return (
          <div key={type} className="flex items-center gap-1.5">
            <span
              className="inline-flex size-4 items-center justify-center rounded-sm text-white"
              style={{ background: RESOURCE_TYPE_COLOR[type] }}
            >
              <Icon aria-hidden className="size-3" />
            </span>
            <span>{t(label)}</span>
          </div>
        );
      })}
      <div className="ml-auto flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded-sm border-2 border-foreground/60" />
          <span className="text-muted-foreground">Approved / completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-5 rounded-sm border-2 border-dashed border-foreground/60" />
          <span className="text-muted-foreground">Requested (pending)</span>
        </div>
      </div>
    </div>
  );
}
