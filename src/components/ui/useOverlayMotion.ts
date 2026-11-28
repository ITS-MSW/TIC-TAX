import { useLayoutEffect, useState } from "react";
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export function useOverlayMotion(
  visible: boolean,
  duration: number,
  ready: boolean,
) {
  const progress = useSharedValue(0);
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);

  useLayoutEffect(() => {
    if (!mounted || (visible && !ready)) return;
    let current = true;
    const finishExit = () => {
      if (current) setMounted(false);
    };
    progress.set(
      withTiming(
        visible ? 1 : 0,
        {
          duration,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished && !visible) scheduleOnRN(finishExit);
        },
      ),
    );
    return () => {
      current = false;
      cancelAnimation(progress);
    };
  }, [duration, mounted, progress, ready, visible]);

  return { mounted, progress };
}
