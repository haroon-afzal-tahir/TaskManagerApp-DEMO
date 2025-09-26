import React, { useEffect } from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../../styles/theme';

interface AnimatedFABProps {
  onPress: () => void;
  icon?: string;
  visible?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const AnimatedFAB: React.FC<AnimatedFABProps> = ({
  onPress,
  icon = 'add',
  visible = true,
}) => {
  const scale = useSharedValue(0);
  const rotation = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      scale.value = withSequence(
        withSpring(1.1, {
          damping: 10,
          stiffness: 250,
        }),
        withSpring(1, {
          damping: 15,
          stiffness: 300,
        })
      );
      opacity.value = withTiming(1, { duration: 200 });
      rotation.value = withSequence(
        withTiming(360, { duration: 400 }),
        withTiming(0, { duration: 0 })
      );
    } else {
      scale.value = withSpring(0);
      opacity.value = withTiming(0, { duration: 150 });
    }
  }, [visible]);

  const handlePressIn = async () => {
    'worklet';
    buttonScale.value = withSpring(0.9, {
      damping: 12,
      stiffness: 400,
    });
  };

  const handlePressOut = () => {
    'worklet';
    buttonScale.value = withSequence(
      withSpring(1.05, {
        damping: 8,
        stiffness: 300,
      }),
      withSpring(1, {
        damping: 12,
        stiffness: 250,
      })
    );
  };

  const handlePress = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    rotation.value = withTiming(rotation.value + 180, { duration: 200 });
    onPress();
  };

  const fabAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      transform: [
        { scale: scale.value * buttonScale.value },
      ],
    };
  });

  const iconAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { rotate: `${rotation.value}deg` },
      ],
    };
  });

  const shadowAnimatedStyle = useAnimatedStyle(() => {
    const shadowOpacity = interpolate(
      buttonScale.value,
      [0.9, 1, 1.1],
      [0.15, 0.3, 0.4],
      Extrapolation.CLAMP
    );
    const shadowRadius = interpolate(
      buttonScale.value,
      [0.9, 1, 1.1],
      [6, 8, 12],
      Extrapolation.CLAMP
    );

    return {
      shadowOpacity,
      shadowRadius,
    };
  });

  return (
    <Animated.View style={[styles.container, fabAnimatedStyle]}>
      <AnimatedTouchable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.fab, shadowAnimatedStyle]}
        activeOpacity={1}
      >
        <Animated.View style={iconAnimatedStyle}>
          <Ionicons name={icon as any} size={28} color="white" />
        </Animated.View>
      </AnimatedTouchable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: theme.spacing.xl,
    right: theme.spacing.lg,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default AnimatedFAB;