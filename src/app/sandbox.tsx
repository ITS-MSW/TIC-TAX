import { Redirect } from "expo-router";

export default function LegacySandbox() {
  return (
    <Redirect href={{ pathname: "/runway", params: { preview: "purchase" } }} />
  );
}
