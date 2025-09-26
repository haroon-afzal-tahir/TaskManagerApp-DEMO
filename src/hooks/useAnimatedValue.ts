import { useCallback } from 'react';
import {
  useSharedValue,
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  Easing,
  WithTimingConfig,
  WithSpringConfig,
} from 'react-native-reanimated';

interface AnimationConfig {
  type?: 'timing' | 'spring';
  duration?: number;
  easing?: typeof Easing.bezier;
  damping?: number;
  stiffness?: number;
  delay?: number;
}

export const useAnimatedValue = (initialValue: number) => {
  const animatedValue = useSharedValue(initialValue);

  const animateTo = useCallback((toValue: number, config?: AnimationConfig) => {
    'worklet';
    const { type = 'timing', duration = 300, delay = 0, ...rest } = config || {};

    if (delay > 0) {
      animatedValue.value = withDelay(
        delay,
        type === 'spring'
          ? withSpring(toValue, rest as WithSpringConfig)
          : withTiming(toValue, { duration, ...rest } as WithTimingConfig)
      );
    } else {
      animatedValue.value = type === 'spring'
        ? withSpring(toValue, rest as WithSpringConfig)
        : withTiming(toValue, { duration, ...rest } as WithTimingConfig);
    }
  }, [animatedValue]);

  const animateSequence = useCallback((values: number[], config?: AnimationConfig) => {
    'worklet';
    const { duration = 300 } = config || {};
    animatedValue.value = withSequence(
      ...values.map(value => withTiming(value, { duration }))
    );
  }, [animatedValue]);

  const reset = useCallback(() => {
    'worklet';
    animatedValue.value = initialValue;
  }, [animatedValue, initialValue]);

  return {
    value: animatedValue,
    animateTo,
    animateSequence,
    reset,
  };
};