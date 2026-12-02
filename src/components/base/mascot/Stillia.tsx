import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  Path,
  type PathProps,
} from "react-native-svg";
import Animated, {
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useCallback, useId } from "react";
import { View } from "react-native";
import { useFocusEffect } from "expo-router";
import {
  BackHair,
  expressions,
  type StilliaPose,
  WavingHand,
  Face,
  FrontHair,
  eyelidCrease,
  sclera,
  ink,
  Paint,
  Shoulders,
  skin,
} from "@/src/assets/stillia/portrait";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const opening =
  "M0 0C49 -31 140 -78 207 -30C192 21 138 49 76 38C40 32 15 18 0 0Z";

function Eye({
  blink,
  gazeX,
  gazeY,
  far = false,
}: {
  blink: SharedValue<number>;
  far?: boolean;
  gazeX: number;
  gazeY: number;
}) {
  const clip = useId().replace(/[^a-zA-Z0-9]/g, "");
  // The lid crosses a fixed iris. Squashing the eye would also flatten the iris.
  const lid = useAnimatedProps<PathProps>(() => {
    const t = blink.value;
    const edge = `C49 ${-31 + 69 * t} 140 ${-78 + 124 * t} 207 -30`;
    return { d: `M0 0${edge}V-130H-10Z` };
  });
  const lashes = useAnimatedProps<PathProps>(() => {
    const t = blink.value;
    return {
      d: `M-64 -16Q-42 -5 -24 -15Q-36 -17 -27 -22Q-6 -14 10 -25C67 ${-49 + 84 * t} 155 ${-101 + 145 * t} 199 ${-44 + 6 * t}L210 -29C147 ${-68 + 114 * t} 55 ${-27 + 65 * t} 4 5Q-5 9 -12 9L-5 2Q-40 5 -64 -16Z`,
    };
  });
  return (
    <G
      transform={
        far ? "matrix(-0.52 0.35 0 0.94 899 550)" : "translate(487 632)"
      }
    >
      <Defs>
        <ClipPath id={clip}>
          <Path d={opening} />
        </ClipPath>
      </Defs>
      <Path fill={sclera} d={opening} />
      <G clipPath={`url(#${clip})`}>
        <Circle
          cx={far ? 78 - gazeX : 137 + gazeX}
          cy={-24 + gazeY}
          r={far ? 60 : 54}
          fill="url(#iris)"
        />
        <Path
          fill={ink}
          opacity={0.08}
          d="M-12 -40Q103 -113 220 -55L219 -13Q123 -65 1 20Z"
        />
        <AnimatedPath fill={skin} animatedProps={lid} />
      </G>
      <Path
        fill={ink}
        d="M-2 -3C36 36 91 48 143 32C92 55 28 41 -2 -3ZM52 34L44 49L60 39ZM85 40L84 54L92 41ZM119 38L124 48L126 36Z"
      />
      <Path
        fill={eyelidCrease}
        d="M35 -61C78 -87 124 -101 170 -78C126 -94 83 -78 35 -61Z"
      />
      <AnimatedPath fill={ink} animatedProps={lashes} />
    </G>
  );
}

function Wave() {
  const angle = useSharedValue(0);
  const reduced = useReducedMotion();
  useFocusEffect(
    useCallback(() => {
      if (reduced) return;
      angle.set(
        withSequence(
          withTiming(-8, { duration: 200 }),
          withRepeat(withTiming(6, { duration: 260 }), 3, true),
          withTiming(0, { duration: 200 }),
        ),
      );
      return () => {
        cancelAnimation(angle);
        angle.set(0);
      };
    }, [angle, reduced]),
  );
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: angle.value + "deg" }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      aria-hidden
      style={[
        {
          position: "absolute",
          left: "7%",
          bottom: 0,
          width: "22%",
          height: "40%",
          transformOrigin: "50% 100%",
        },
        style,
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 220 500"
        preserveAspectRatio="none"
      >
        <WavingHand />
      </Svg>
    </Animated.View>
  );
}

export function Stillia({
  pose = "Neutral",
  blink: manualBlink,
}: {
  pose?: StilliaPose;
  blink?: SharedValue<number>;
}) {
  const idleBlink = useSharedValue(0);
  const blink = manualBlink ?? idleBlink;
  const reduced = useReducedMotion();
  useFocusEffect(
    useCallback(() => {
      if (pose !== "Loading" || reduced) return;
      blink.set(
        withRepeat(
          withSequence(
            withDelay(1950, withTiming(1, { duration: 140 })),
            withTiming(0, { duration: 240 }),
          ),
          -1,
          false,
        ),
      );
      return () => {
        cancelAnimation(blink);
        blink.set(0);
      };
    }, [blink, pose, reduced]),
  );
  const { mouth, brow, gazeX, gazeY } = expressions[pose];
  return (
    <View style={{ flex: 1, overflow: "hidden" }}>
      <Svg
        viewBox="0 0 1122 1402"
        width="100%"
        height="100%"
        accessibilityLabel={
          pose === "Neutral"
            ? "Stillia, looking to the right"
            : `Stillia · ${pose}`
        }
        accessibilityRole="image"
      >
        <Paint />
        <BackHair />
        <Shoulders />
        <Face mouth={mouth} />
        <G id="brows" fill={ink}>
          <Path
            transform={`rotate(${brow} 578 486)`}
            d="M513 513C535 490 588 463 630 470C643 472 659 479 656 484C652 487 641 486 628 487C581 488 540 501 513 513Z"
          />
          <Path
            transform={`rotate(${-brow} 825 441)`}
            d="M785 454C794 437 821 424 846 425C859 425 869 427 871 434C872 439 863 441 855 441C829 443 809 452 791 460C785 463 781 461 785 454Z"
          />
        </G>
        <FrontHair />
        <Eye blink={blink} gazeX={gazeX} gazeY={gazeY} />
        <Eye blink={blink} gazeX={gazeX} gazeY={gazeY} far />
      </Svg>
      {pose === "Welcome" && <Wave />}
    </View>
  );
}
