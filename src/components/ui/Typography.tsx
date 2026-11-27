import { Text, type TextProps } from "react-native";

const styles = {
  title: "text-title font-bold text-ink",
  heading: "text-heading font-semibold text-ink",
  body: "text-body text-ink",
  label: "text-label font-semibold text-ink",
  caption: "text-label text-muted",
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
      className={styles[variant]}
    />
  );
}
