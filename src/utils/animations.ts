import {
  withTiming,
  withSpring,
  withSequence,
  withDelay,
  Easing,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

export const animationConfig = {
  timing: {
    fast: { duration: 150, easing: Easing.out(Easing.ease) },
    normal: { duration: 300, easing: Easing.inOut(Easing.ease) },
    slow: { duration: 500, easing: Easing.inOut(Easing.ease) },
  },
  spring: {
    gentle: { damping: 15, stiffness: 150 },
    bouncy: { damping: 10, stiffness: 200 },
    stiff: { damping: 20, stiffness: 300 },
  },
};

export const createStaggerAnimation = (index: number, baseDelay = 100) => {
  'worklet';
  return withDelay(index * baseDelay, withSpring(1, animationConfig.spring.gentle));
};

export const createEnterAnimation = (from = 0, to = 1) => {
  'worklet';
  return withTiming(to, animationConfig.timing.normal);
};

export const createExitAnimation = (from = 1, to = 0) => {
  'worklet';
  return withTiming(to, animationConfig.timing.fast);
};

export const createBounceAnimation = (initialValue = 1) => {
  'worklet';
  return withSequence(
    withTiming(initialValue * 0.9, { duration: 100 }),
    withSpring(initialValue * 1.1, animationConfig.spring.bouncy),
    withSpring(initialValue, animationConfig.spring.gentle)
  );
};

export const createShakeAnimation = (initialValue = 0) => {
  'worklet';
  return withSequence(
    withTiming(10, { duration: 50 }),
    withTiming(-10, { duration: 100 }),
    withTiming(10, { duration: 100 }),
    withTiming(initialValue, { duration: 50 })
  );
};

export const createPulseAnimation = (minScale = 1, maxScale = 1.05) => {
  'worklet';
  return withSequence(
    withTiming(maxScale, { duration: 300 }),
    withTiming(minScale, { duration: 300 })
  );
};

export const interpolateScale = (value: number, inputRange: number[], outputRange: number[]) => {
  'worklet';
  return interpolate(
    value,
    inputRange,
    outputRange,
    {
      extrapolateLeft: Extrapolation.CLAMP,
      extrapolateRight: Extrapolation.CLAMP,
    }
  );
};