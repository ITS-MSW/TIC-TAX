import type { Icon as PhosphorIcon, IconProps } from "phosphor-react-native";
import { useCSSVariable } from "uniwind";

export function Icon({
  glyph: Glyph,
  color,
  ...props
}: Omit<IconProps, "title" | "titleId"> & { glyph: PhosphorIcon }) {
  const text = useCSSVariable("--color-text");
  return <Glyph size={24} color={color ?? text?.toString()} {...props} />;
}
