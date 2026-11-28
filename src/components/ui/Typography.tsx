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

export function Typography({
  variant = "body",
  ...props
}: TextProps & { variant?: keyof typeof styles }) {
  return (
    <Text
      accessibilityRole={
        variant === "title" || variant === "heading" ? "header" : undefined
      }
      {...props}
      className={`text-text ${styles[variant]}`}
    />
  );
}
