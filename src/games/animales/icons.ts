/** Íconos SVG de Lucide (https://lucide.dev). Solo se importan los que se usan. */
import {
  Bird,
  Bug,
  Droplets,
  Earth,
  Fish,
  LayoutGrid,
  type LucideIcon,
  MapPin,
  Panda,
  PawPrint,
  Sun,
  Tractor,
  TreePine,
  Turtle,
  Waves,
} from "lucide-react";

export const ICONS = {
  bird: Bird,
  bug: Bug,
  droplets: Droplets,
  earth: Earth,
  fish: Fish,
  grid: LayoutGrid,
  "map-pin": MapPin,
  panda: Panda,
  paw: PawPrint,
  sun: Sun,
  tractor: Tractor,
  tree: TreePine,
  turtle: Turtle,
  waves: Waves,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;
