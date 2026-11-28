import { Text, type TextProps } from "react-native";

export const labelSize = "text-[14px]";

const styles = {
  amount: "max-w-full text-[46px] font-medium tracking-tight",
  title: "text-[30px] font-bold",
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
  ...props
}: TextProps & { variant?: keyof typeof styles; tone?: keyof typeof colors }) {
  return (
    <Text
      accessibilityRole={
        variant === "title" || variant === "heading" ? "header" : undefined
      }
      {...props}
      className={`${colors[tone]} ${styles[variant]}`}
    />
  );
}
