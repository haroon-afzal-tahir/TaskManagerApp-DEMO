import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeIn,
  SlideInRight,
} from 'react-native-reanimated';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../navigation/AppNavigator';
import { theme } from '../styles/theme';
import { useTaskManager } from '../hooks/useTaskManager';
import AnimatedButton from '../components/common/AnimatedButton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import AddTaskModal from './AddTaskModal';
import * as Haptics from 'expo-haptics';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TaskDetail'>;
type RoutePropType = RouteProp<RootStackParamList, 'TaskDetail'>;

const TaskDetailScreen: React.FC = () => {
  // Get route params first
  const route = useRoute<RoutePropType>();
  const { taskId } = route.params;

  // Then get navigation and task manager
  const navigation = useNavigation<NavigationProp>();
  const taskManager = useTaskManager();

  // Destructure after getting task manager
  const { toggleTask, deleteTask, updateTask, tasks } = taskManager;
  const currentTask = tasks.find(t => t.id === taskId);

  // All state hooks together
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  // All shared values together
  const contentScale = useSharedValue(0.9);
  const contentOpacity = useSharedValue(0);
  const checkScale = useSharedValue(currentTask?.completed ? 1 : 0);

  // Single navigation effect
  useEffect(() => {
    if (!currentTask && tasks.length > 0) {
      const timer = setTimeout(() => {
        navigation.replace('TaskList');
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [currentTask, tasks.length, navigation]);

  // Animation effects together
  useEffect(() => {
    if (currentTask) {
      contentScale.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
      });
      contentOpacity.value = withTiming(1, { duration: 300 });
      checkScale.value = withSpring(currentTask.completed ? 1 : 0, {
        damping: 15,
        stiffness: 200,
      });
    }
  }, [currentTask, contentScale, contentOpacity, checkScale]);

  // Early return only after all hooks are called
  if (!currentTask) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
        </View>
      </SafeAreaView>
    );
  }


  const handleToggleComplete = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleTask(currentTask.id);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
            // Navigate back immediately
            navigation.replace('TaskList');
            // Delete after navigation
            setTimeout(async () => {
              await deleteTask(currentTask.id);
            }, 50);
          },
        },
      ]
    );
  };

  const handleEdit = async (updatedTask: any) => {
    await updateTask(currentTask.id, updatedTask);
    setIsEditModalVisible(false);
  };

  const getPriorityColor = () => {
    return theme.priorities[currentTask.priority].color;
  };

  const isOverdue = () => {
    if (!currentTask.dueDate) return false;
    return new Date(currentTask.dueDate) < new Date() && !currentTask.completed;
  };

  const formatDate = (date: Date | undefined) => {
    if (!date) return 'No due date';
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const contentAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: contentOpacity.value,
      transform: [{ scale: contentScale.value }],
    };
  });

  const checkAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: checkScale.value }],
      opacity: checkScale.value,
    };
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons
            name="arrow-back"
            size={24}
            color={theme.colors.text.primary}
          />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => setIsEditModalVisible(true)}
            style={styles.headerButton}
          >
            <Ionicons
              name="create-outline"
              size={24}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.headerButton}>
            <Ionicons
              name="trash-outline"
              size={24}
              color={theme.colors.danger}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.taskCard, contentAnimatedStyle]}>
          {/* Task Title and Checkbox */}
          <View style={styles.titleSection}>
            <TouchableOpacity
              onPress={handleToggleComplete}
              style={styles.checkbox}
            >
              <View
                style={[
                  styles.checkboxInner,
                  { borderColor: getPriorityColor() },
                  currentTask.completed && {
                    backgroundColor: getPriorityColor(),
                    borderWidth: 0,
                  },
                ]}
              >
                <Animated.View style={checkAnimatedStyle}>
                  <Ionicons name="checkmark" size={20} color="white" />
                </Animated.View>
              </View>
            </TouchableOpacity>
            <View style={styles.titleContainer}>
              <Text
                style={[
                  styles.title,
                  currentTask.completed && styles.completedText,
                ]}
              >
                {currentTask.title}
              </Text>
            </View>
          </View>

          {/* Priority Badge */}
          <View style={styles.metadataRow}>
            <View style={styles.metadataItem}>
              <Text style={styles.metadataLabel}>Priority</Text>
              <View
                style={[
                  styles.priorityBadge,
                  { backgroundColor: getPriorityColor() },
                ]}
              >
                <Text style={styles.priorityText}>
                  {theme.priorities[currentTask.priority].label}
                </Text>
              </View>
            </View>
          </View>

          {/* Due Date */}
          <View style={styles.metadataRow}>
            <View style={styles.metadataItem}>
              <Text style={styles.metadataLabel}>Due Date</Text>
              <View style={styles.dueDateContainer}>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={
                    isOverdue()
                      ? theme.colors.danger
                      : theme.colors.text.secondary
                  }
                />
                <Text
                  style={[
                    styles.dueDateText,
                    isOverdue() && styles.overdueText,
                  ]}
                >
                  {formatDate(currentTask.dueDate)}
                </Text>
              </View>
            </View>
          </View>

          {/* Description */}
          {currentTask.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.metadataLabel}>Description</Text>
              <Text style={styles.description}>{currentTask.description}</Text>
            </View>
          )}

          {/* Status Section */}
          <View style={styles.statusSection}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: currentTask.completed
                    ? theme.colors.success + '20'
                    : theme.colors.warning + '20',
                },
              ]}
            >
              <Ionicons
                name={currentTask.completed ? 'checkmark-circle' : 'time-outline'}
                size={20}
                color={
                  currentTask.completed
                    ? theme.colors.success
                    : theme.colors.warning
                }
              />
              <Text
                style={[
                  styles.statusText,
                  {
                    color: currentTask.completed
                      ? theme.colors.success
                      : theme.colors.warning,
                  },
                ]}
              >
                {currentTask.completed ? 'Completed' : 'In Progress'}
              </Text>
            </View>
          </View>

          {/* Timestamps */}
          <View style={styles.timestampsSection}>
            <View style={styles.timestamp}>
              <Text style={styles.timestampLabel}>Created</Text>
              <Text style={styles.timestampValue}>
                {new Date(currentTask.createdAt).toLocaleString()}
              </Text>
            </View>
            <View style={styles.timestamp}>
              <Text style={styles.timestampLabel}>Last Updated</Text>
              <Text style={styles.timestampValue}>
                {new Date(currentTask.updatedAt).toLocaleString()}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <AnimatedButton
            title={currentTask.completed ? 'Mark as Incomplete' : 'Mark as Complete'}
            onPress={handleToggleComplete}
            variant={currentTask.completed ? 'secondary' : 'success'}
            icon={
              <Ionicons
                name={currentTask.completed ? 'close-circle' : 'checkmark-circle'}
                size={20}
                color="white"
              />
            }
          />
        </View>
      </ScrollView>

      {/* Edit Modal */}
      <AddTaskModal
        visible={isEditModalVisible}
        onClose={() => setIsEditModalVisible(false)}
        onSubmit={handleEdit}
        task={currentTask}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  headerButton: {
    padding: theme.spacing.xs,
  },
  content: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  taskCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.lg,
  },
  checkbox: {
    marginRight: theme.spacing.md,
    marginTop: theme.spacing.xs,
  },
  checkboxInner: {
    width: 28,
    height: 28,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    lineHeight: 32,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  metadataRow: {
    marginBottom: theme.spacing.md,
  },
  metadataItem: {
    gap: theme.spacing.sm,
  },
  metadataLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
    marginBottom: theme.spacing.xs,
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  priorityText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  dueDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  dueDateText: {
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  overdueText: {
    color: theme.colors.danger,
    fontWeight: '600',
  },
  descriptionSection: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  description: {
    fontSize: 16,
    color: theme.colors.text.primary,
    lineHeight: 24,
    marginTop: theme.spacing.sm,
  },
  statusSection: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    gap: theme.spacing.sm,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timestampsSection: {
    marginTop: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: theme.spacing.sm,
  },
  timestamp: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timestampLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  timestampValue: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  actions: {
    marginBottom: theme.spacing.xl,
  },
});

export default TaskDetailScreen;