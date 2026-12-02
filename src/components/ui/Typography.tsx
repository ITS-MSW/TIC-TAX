import { createContext, useContext, type PropsWithChildren } from "react";
import { useFonts } from "expo-font";
import { Text, type TextProps } from "react-native";

export const labelSize = "text-[14px]";

const displayFace = { fontFamily: "SpaceMono-Regular" };
const FontReady = createContext(false);

export function TypographyProvider({ children }: PropsWithChildren) {
  const [ready] = useFonts({
    [displayFace.fontFamily]: require("@/src/assets/fonts/SpaceMono-Regular.ttf"),
  });
  return <FontReady.Provider value={ready}>{children}</FontReady.Provider>;
}

const styles = {
  amount: "max-w-full text-[46px] tracking-tight",
  title: "text-[30px]",
  pageHeading: "text-[20px]",
  heading: "text-[20px] font-semibold",
  body: "text-[16px]",
  label: `${labelSize} font-semibold`,
  caption: `${labelSize} opacity-70`,
};

const colors = {
  default: "text-text",
  onPrimary: "text-foreground dark:text-text",
  inflow: "text-inflow",
  outflow: "text-outflow",
};

export function Typography({
  variant = "body",
  tone = "default",
  style,
  ...props
}: TextProps & { variant?: keyof typeof styles; tone?: keyof typeof colors }) {
  const ready = useContext(FontReady);
  const display =
    variant === "amount" || variant === "title" || variant === "pageHeading";
  return (
    <Text
      accessibilityRole={
        variant === "title" ||
        variant === "pageHeading" ||
        variant === "heading"
          ? "header"
          : undefined
      }
      {...props}
      style={ready && display ? [displayFace, style] : style}
      className={`${colors[tone]} ${styles[variant]}`}
    />
  );
}
