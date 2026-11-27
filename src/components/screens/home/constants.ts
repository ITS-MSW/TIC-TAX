import { CarIcon } from "phosphor-react-native/src/icons/Car";
import { ForkKnifeIcon } from "phosphor-react-native/src/icons/ForkKnife";
import { CloudIcon } from "phosphor-react-native/src/icons/Cloud";
import { WrenchIcon } from "phosphor-react-native/src/icons/Wrench";
import { CubeIcon } from "phosphor-react-native/src/icons/Cube";
import { MoneyIcon } from "phosphor-react-native/src/icons/Money";
import type { Icon } from "phosphor-react-native";

export const CATEGORIES = [
  "Taxi",
  "Food",
  "SaaS",
  "Equipement",
  "Junk",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_ICONS = new Map<string, Icon>([
  ["Taxi", CarIcon],
  ["Food", ForkKnifeIcon],
  ["SaaS", CloudIcon],
  ["Equipement", WrenchIcon],
  ["Junk", CubeIcon],
  ["Income", MoneyIcon],
]);
