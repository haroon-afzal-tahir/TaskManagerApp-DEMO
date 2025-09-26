import React, { useEffect } from 'react';
import { RefreshControl, RefreshControlProps } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { theme } from '../../styles/theme';

interface CustomRefreshControlProps extends Omit<RefreshControlProps, 'refreshing'> {
  refreshing: boolean;
  onRefresh: () => void;
}

const CustomRefreshControl: React.FC<CustomRefreshControlProps> = ({
  refreshing,
  onRefresh,
  ...props
}) => {
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (refreshing) {
      // Start refresh animation
      scale.value = withSequence(
        withSpring(1.2, {
          damping: 8,
          stiffness: 100,
        }),
        withSpring(1, {
          damping: 12,
          stiffness: 150,
        })
      );

      rotation.value = withTiming(360, {
        duration: 1000,
      });
    } else {
      // Reset animation
      scale.value = withSpring(1);
      rotation.value = withTiming(0, { duration: 200 });
    }
  }, [refreshing]);

  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={theme.colors.primary}
      colors={[theme.colors.primary]}
      progressBackgroundColor={theme.colors.surface}
      {...props}
    />
  );
};

export default CustomRefreshControl;