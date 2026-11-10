import { Crown, Landmark, Moon } from "lucide-react";

export const MOSQUE_CATEGORIES = [
  {
    key: "mosque",
    name: "مسجد",
    markerColor: "#ffffff",
    markerIconColor: "#0e4937",
    icon: Moon,
    badgeClass: "border-border bg-category-mosque text-category-mosque-foreground",
  },
  {
    key: "jamea",
    name: "جامع",
    markerColor: "#a8d5bd",
    markerIconColor: "#0e4937",
    icon: Landmark,
    badgeClass: "border-category-jamea bg-category-jamea text-category-jamea-foreground",
  },
  {
    key: "grand",
    name: "جامع كبير",
    markerColor: "#0e4937",
    markerIconColor: "#fcfbf8",
    icon: Crown,
    badgeClass: "border-category-grand bg-category-grand text-category-grand-foreground",
  },
];

export function getMosqueCapacity(mosque) {
  return (Number(mosque?.capacity_men) || 0) + (Number(mosque?.capacity_women) || 0);
}

export function getMosqueCategory(mosque) {
  const total = getMosqueCapacity(mosque);
  const index = total >= 2000 ? 2 : total >= 500 ? 1 : 0;
  return { ...MOSQUE_CATEGORIES[index], total };
}