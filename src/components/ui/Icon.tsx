import type { Icon as PhosphorIcon, IconProps } from "phosphor-react-native";
import { useCSSVariable } from "uniwind";

export function Icon({
  glyph: Glyph,
  color,
  ...props
}: Omit<IconProps, "title" | "titleId"> & { glyph: PhosphorIcon }) {
  const ink = useCSSVariable("--color-ink");
  return <Glyph size={24} color={color ?? ink?.toString()} {...props} />;
}
