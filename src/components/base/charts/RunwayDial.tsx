import { View } from "react-native";
import Svg, { Circle, G, Line, Path } from "react-native-svg";
import { useCSSVariable } from "uniwind";
import { FrontPortrait } from "@/src/assets/stillia/FrontPortrait";
import { Typography } from "@/src/components/ui/Typography";
import { happyRunwayDays, runwayMood } from "@/src/lib/runway";

function point(fraction: number, radius: number) {
  const angle = ((135 + fraction * 270) * Math.PI) / 180;
  return {
    x: 160 + radius * Math.cos(angle),
    y: 139 + radius * Math.sin(angle),
  };
}

const first = point(0, 124);
const last = point(1, 124);
const arc = `M${first.x} ${first.y} A124 124 0 1 1 ${last.x} ${last.y}`;
const ticks = Array.from({ length: 31 }, (_, i) => {
  const start = point(i / 30, i % 5 === 0 ? 104 : 109);
  const end = point(i / 30, 113);
  return <Line key={i} x1={start.x} y1={start.y} x2={end.x} y2={end.y} />;
});

export function RunwayDial({ days }: { days: number }) {
  const [outflow, inflow, primary, ink, canvas] = useCSSVariable([
    "--color-outflow",
    "--color-inflow",
    "--color-primary",
    "--color-text",
    "--color-canvas",
  ]).map((color) => color?.toString());
  const count = Math.round(days);
  const label =
    count === Infinity
      ? "Unlimited"
      : `${count} ${count === 1 ? "day" : "days"}`;
  const mood = runwayMood(count);
  const marker = point(Math.min(count / happyRunwayDays, 1), 124);
  const moodColor =
    mood === "Happy" ? primary : mood === "Indifferent" ? inflow : outflow;
  return (
    <View
      className="w-full items-center"
      accessible
      accessibilityRole="header"
      accessibilityLabel={`Current runway, ${label}. Stillia is ${mood.toLowerCase()}.`}
    >
      <View
        aria-hidden
        style={{ width: 348, maxWidth: "100%", aspectRatio: 300 / 236 }}
      >
        <Svg width="100%" height="100%" viewBox="10 0 300 236">
          <Path
            d={arc}
            stroke={moodColor}
            strokeWidth={12}
            strokeLinecap="round"
            fill="none"
          />
          <G
            stroke={ink}
            opacity={0.43}
            strokeWidth={1.6}
            strokeLinecap="round"
          >
            {ticks}
          </G>
          <Circle
            cx={marker.x}
            cy={marker.y}
            r={8}
            fill={moodColor}
            stroke={canvas}
            strokeWidth={4}
          />
        </Svg>
        <View
          style={{
            position: "absolute",
            width: "58%",
            height: "80%",
            left: "21%",
            top: "12%",
          }}
        >
          <FrontPortrait mood={mood} fadeBottom />
        </View>
      </View>
      <View className="items-center" style={{ marginTop: -33 }}>
        <Typography
          variant={
            count === Infinity || String(count).length > 5 ? "title" : "amount"
          }
        >
          {count === Infinity ? "Unlimited" : count}
        </Typography>
        {count !== Infinity && (
          <Typography variant="caption">
            {count === 1 ? "day" : "days"}
          </Typography>
        )}
      </View>
    </View>
  );
}
