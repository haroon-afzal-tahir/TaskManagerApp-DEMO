import { useCallback, useEffect } from 'react';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../types';
import { sampleTasks } from '../utils/sampleData';
import * as Haptics from 'expo-haptics';

export const useTaskManager = () => {
  const store = useTaskStore();

  // Load tasks on mount
  useEffect(() => {
    loadTasksWithSampleData();
  }, []);

  const loadTasksWithSampleData = async () => {
    await store.loadTasks();
    // If no tasks exist, add sample data
    if (store.tasks.length === 0) {
      for (const taskData of sampleTasks) {
        await store.addTask(taskData);
      }
    }
  };

  const addTaskWithHaptic = useCallback(async (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await store.addTask(task);
  }, [store]);

  const toggleTaskWithHaptic = useCallback(async (id: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await store.toggleTask(id);
  }, [store]);

  const deleteTaskWithHaptic = useCallback(async (id: string) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await store.deleteTask(id);
  }, [store]);

  const updateTaskWithHaptic = useCallback(async (id: string, updates: Partial<Task>) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await store.updateTask(id, updates);
  }, [store]);

  return {
    ...store,
    tasks: store.getFilteredTasks(),
    addTask: addTaskWithHaptic,
    toggleTask: toggleTaskWithHaptic,
    deleteTask: deleteTaskWithHaptic,
    updateTask: updateTaskWithHaptic,
  };
};