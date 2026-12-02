import type { Icon as PhosphorIcon, IconProps } from "phosphor-react-native";
import { useCSSVariable } from "uniwind";

export const iconWeights = ["duotone", "fill"] as const;

export function Icon({
  glyph: Glyph,
  color,
  weight = "duotone",
  ...props
}: Omit<IconProps, "title" | "titleId" | "weight"> & {
  glyph: PhosphorIcon;
  weight?: (typeof iconWeights)[number];
}) {
  const text = useCSSVariable("--color-text");
  return (
    <Glyph
      weight={weight}
      size={24}
      color={color ?? text?.toString()}
      {...props}
    />
  );
}
