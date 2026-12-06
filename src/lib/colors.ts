import { Bike, Car, DoorOpen, Projector, type LucideIcon } from "lucide-react";
import type { Resource, ResourceType } from "@/types";

/**
 * One color per asset type, so a color always means the same kind of asset
 * no matter how many assets exist. Individual assets are told apart by name
 * and icon, never by color.
 */
export const RESOURCE_TYPE_COLOR: Record<ResourceType, string> = {
  room: "#007EA2",
  car: "#A45C31",
  bike: "#8E5B99",
  equipment: "#4C8141",
};

export const RESOURCE_TYPE_ICON: Record<ResourceType, LucideIcon> = {
  room: DoorOpen,
  car: Car,
  bike: Bike,
  equipment: Projector,
};

// Bookings whose asset was deleted have no type.
const UNKNOWN_RESOURCE_COLOR = "#64748B";

export function colorForResource(resource?: Pick<Resource, "type">): string {
  return (resource && RESOURCE_TYPE_COLOR[resource.type]) || UNKNOWN_RESOURCE_COLOR;
}
