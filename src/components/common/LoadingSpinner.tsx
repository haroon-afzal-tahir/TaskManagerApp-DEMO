import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  withSequence,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { theme } from '../../styles/theme';

interface LoadingSpinnerProps {
  size?: number;
  color?: string;
  style?: any;
  variant?: 'spinner' | 'pulse' | 'dots';
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 40,
  color = theme.colors.primary,
  style,
  variant = 'spinner',
}) => {
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Entrance animation
    opacity.value = withTiming(1, { duration: 300 });
    scale.value = withSpring(1, {
      damping: 12,
      stiffness: 200,
    });

    if (variant === 'spinner') {
      rotation.value = withRepeat(
        withTiming(360, {
          duration: 1000,
          easing: Easing.linear,
        }),
        -1,
        false
      );
    } else if (variant === 'pulse') {
      scale.value = withRepeat(
        withSequence(
          withSpring(1.3, { damping: 8, stiffness: 100 }),
          withSpring(1, { damping: 8, stiffness: 100 })
        ),
        -1,
        true
      );
    }
  }, [variant]);

  const spinnerStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [
        { rotate: `${rotation.value}deg` },
        { scale: variant === 'spinner' ? 1 : scale.value },
      ],
    };
  });

  const pulseStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [{ scale: scale.value }],
    };
  });

  const renderSpinner = () => (
    <Animated.View
      style={[
        styles.spinner,
        {
          width: size,
          height: size,
          borderColor: color,
          borderRightColor: 'transparent',
        },
        spinnerStyle,
      ]}
    />
  );

  const renderPulse = () => (
    <Animated.View
      style={[
        styles.pulse,
        {
          width: size,
          height: size,
          backgroundColor: color,
        },
        pulseStyle,
      ]}
    />
  );

  return (
    <View style={[styles.container, style]}>
      {variant === 'spinner' && renderSpinner()}
      {variant === 'pulse' && renderPulse()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  spinner: {
    borderWidth: 3,
    borderRadius: 999,
  },
  pulse: {
    borderRadius: 999,
  },
});

export default LoadingSpinner;