import { useCallback } from 'react';
import {
  Gesture,
  GestureUpdateEvent,
  PanGestureHandlerEventPayload,
} from 'react-native-gesture-handler';
import {
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { SWIPE_THRESHOLD } from '../utils/constants';

interface UseSwipeGestureProps {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  itemWidth?: number;
  threshold?: number;
}

export const useSwipeGesture = ({
  onSwipeLeft,
  onSwipeRight,
  itemWidth = 300,
  threshold = SWIPE_THRESHOLD,
}: UseSwipeGestureProps) => {
  const translateX = useSharedValue(0);
  const itemHeight = useSharedValue(1);
  const opacity = useSharedValue(1);

  const triggerHaptic = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, []);

  const gesture = Gesture.Pan()
    .onUpdate((event: GestureUpdateEvent<PanGestureHandlerEventPayload>) => {
      'worklet';
      translateX.value = event.translationX;

      // Visual feedback when approaching threshold
      if (Math.abs(event.translationX) > itemWidth * threshold * 0.8) {
        runOnJS(triggerHaptic)();
      }
    })
    .onEnd(() => {
      'worklet';
      const shouldSwipeLeft = translateX.value < -itemWidth * threshold;
      const shouldSwipeRight = translateX.value > itemWidth * threshold;

      if (shouldSwipeLeft && onSwipeLeft) {
        // Animate out to the left
        translateX.value = withTiming(-itemWidth * 1.5, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 });
        itemHeight.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(onSwipeLeft)();
        });
      } else if (shouldSwipeRight && onSwipeRight) {
        // Animate out to the right
        translateX.value = withTiming(itemWidth * 1.5, { duration: 200 });
        opacity.value = withTiming(0, { duration: 200 });
        itemHeight.value = withTiming(0, { duration: 200 }, () => {
          runOnJS(onSwipeRight)();
        });
      } else {
        // Spring back to original position
        translateX.value = withSpring(0, {
          damping: 20,
          stiffness: 200,
        });
      }
    });

  return {
    gesture,
    translateX,
    itemHeight,
    opacity,
  };
};

export const useLongPressGesture = (onLongPress: () => void, duration = 500) => {
  const scale = useSharedValue(1);

  const triggerHaptic = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  }, []);

  const gesture = Gesture.LongPress()
    .minDuration(duration)
    .onStart(() => {
      'worklet';
      scale.value = withSpring(1.05, {
        damping: 15,
        stiffness: 400,
      });
      runOnJS(triggerHaptic)();
    })
    .onEnd(() => {
      'worklet';
      scale.value = withSpring(1);
      runOnJS(onLongPress)();
    });

  return {
    gesture,
    scale,
  };
};