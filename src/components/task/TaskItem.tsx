import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  interpolate,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../../types';
import { theme } from '../../styles/theme';
import { useSwipeGesture } from '../../hooks/useGestures';
import { STAGGER_DELAY, ITEM_HEIGHT } from '../../utils/constants';
import * as Haptics from 'expo-haptics';

interface TaskItemProps {
  task: Task;
  index: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onPress: (task: Task) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  index,
  onToggle,
  onDelete,
  onPress,
}) => {
  const checkScale = useSharedValue(task.completed ? 1 : 0);
  const taskOpacity = useSharedValue(0);
  const itemScale = useSharedValue(0.8);

  const { gesture, translateX, opacity, itemHeight } = useSwipeGesture({
    onSwipeLeft: () => onDelete(task.id),
    itemWidth: 350,
  });

  useEffect(() => {
    taskOpacity.value = withDelay(
      index * STAGGER_DELAY,
      withTiming(1, { duration: 250 })
    );
    itemScale.value = withDelay(
      index * STAGGER_DELAY,
      withSequence(
        withSpring(0.9, {
          damping: 12,
          stiffness: 300,
        }),
        withSpring(1, {
          damping: 15,
          stiffness: 250,
        })
      )
    );
  }, []);

  useEffect(() => {
    checkScale.value = withSpring(task.completed ? 1 : 0, {
      damping: 12,
      stiffness: 300,
    });
  }, [task.completed]);

  const handleToggle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    checkScale.value = withSequence(
      withSpring(!task.completed ? 1.2 : 0, {
        damping: 10,
        stiffness: 400,
      }),
      withSpring(!task.completed ? 1 : 0, {
        damping: 15,
        stiffness: 300,
      })
    );
    onToggle(task.id);
  };

  const getPriorityColor = () => {
    return theme.priorities[task.priority].color;
  };

  const isOverdue = () => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < new Date() && !task.completed;
  };

  const formatDueDate = () => {
    if (!task.dueDate) return null;
    const date = new Date(task.dueDate);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const containerAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: taskOpacity.value * opacity.value,
      height: itemHeight.value === 0 ? 0 : undefined,
      transform: [{ scale: itemScale.value }],
    };
  });

  const taskContentAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  const checkAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: checkScale.value }],
      opacity: checkScale.value,
    };
  });

  const deleteBackgroundStyle = useAnimatedStyle(() => {
    const deleteOpacity = interpolate(
      translateX.value,
      [-80, -20, 0],
      [1, 0.8, 0]
    );
    const deleteScale = interpolate(
      translateX.value,
      [-80, -20, 0],
      [1, 1, 0.8]
    );
    return {
      opacity: deleteOpacity,
      transform: [{ scale: deleteScale }],
    };
  });

  return (
    <Animated.View style={[styles.container, containerAnimatedStyle]}>
      <Animated.View
        style={[styles.deleteBackground, deleteBackgroundStyle]}
      >
        <Ionicons name="trash" size={24} color="white" />
      </Animated.View>

      <GestureDetector gesture={gesture}>
        <AnimatedPressable
          onPress={() => onPress(task)}
          style={[
            styles.taskContent,
            task.completed && styles.completedTask,
            taskContentAnimatedStyle,
          ]}
        >
          <Pressable onPress={handleToggle} style={styles.checkbox}>
            <View
              style={[
                styles.checkboxInner,
                { borderColor: getPriorityColor() },
                task.completed && {
                  backgroundColor: getPriorityColor(),
                  borderWidth: 0,
                },
              ]}
            >
              <Animated.View style={checkAnimatedStyle}>
                <Ionicons name="checkmark" size={16} color="white" />
              </Animated.View>
            </View>
          </Pressable>

          <View style={styles.taskInfo}>
            <Text
              style={[
                styles.title,
                task.completed && styles.completedText,
              ]}
              numberOfLines={1}
            >
              {task.title}
            </Text>
            {task.description && (
              <Text
                style={[
                  styles.description,
                  task.completed && styles.completedText,
                ]}
                numberOfLines={2}
              >
                {task.description}
              </Text>
            )}
            <View style={styles.metadata}>
              <View
                style={[
                  styles.priorityBadge,
                  { backgroundColor: `${getPriorityColor()}20` },
                ]}
              >
                <Text
                  style={[
                    styles.priorityText,
                    { color: getPriorityColor() },
                  ]}
                >
                  {theme.priorities[task.priority].label}
                </Text>
              </View>
              {task.dueDate && (
                <View style={styles.dueDateContainer}>
                  <Ionicons
                    name="calendar-outline"
                    size={14}
                    color={
                      isOverdue()
                        ? theme.colors.danger
                        : theme.colors.text.secondary
                    }
                  />
                  <Text
                    style={[
                      styles.dueDate,
                      isOverdue() && styles.overdueText,
                    ]}
                  >
                    {formatDueDate()}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </AnimatedPressable>
      </GestureDetector>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.lg,
    minHeight: ITEM_HEIGHT,
    position: 'relative',
    overflow: 'hidden',
  },
  deleteBackground: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: theme.colors.danger,
    borderRadius: theme.borderRadius.lg,
    justifyContent: 'flex-end',
    alignItems: 'center',
    flexDirection: 'row',
    paddingRight: theme.spacing.lg,
  },
  taskContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  completedTask: {
    opacity: 0.7,
  },
  checkbox: {
    marginRight: theme.spacing.md,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  description: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.sm,
    lineHeight: 20,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  priorityBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dueDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  overdueText: {
    color: theme.colors.danger,
    fontWeight: '600',
  },
});

export default TaskItem;