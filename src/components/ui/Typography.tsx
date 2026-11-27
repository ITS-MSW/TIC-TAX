import { Text, type TextProps } from "react-native";

export const bodySize = "text-[16px]";

const styles = {
  title: "text-[30px] font-bold",
  heading: "text-[20px] font-semibold",
  body: bodySize,
  label: "text-[14px] font-semibold",
  caption: "text-[14px] opacity-70",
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
