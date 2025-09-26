import { useCallback, useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../types';
import { sampleTasks } from '../utils/sampleData';
import { storageService } from '../utils/storage';
import { SAMPLE_DATA_KEY } from '../utils/constants';
import * as Haptics from 'expo-haptics';

export const useTaskManager = () => {
  const store = useTaskStore();
  const initializationStarted = useRef(false);

  // Load tasks on mount
  useEffect(() => {
    const initializeTasks = async () => {
      // Prevent multiple initialization calls
      if (initializationStarted.current) return;
      initializationStarted.current = true;

      await store.loadTasks();

      // Check if sample data was already added
      const sampleDataAdded = await AsyncStorage.getItem(SAMPLE_DATA_KEY);

      // Check storage directly to ensure we have the most up-to-date data
      const storedTasks = await storageService.loadTasks();

      // Add sample data only if:
      // 1. No tasks exist in storage
      // 2. Sample data hasn't been added before
      if (storedTasks.length === 0 && !sampleDataAdded) {
        // Mark sample data as added
        await AsyncStorage.setItem(SAMPLE_DATA_KEY, 'true');

        // Add sample tasks
        for (const taskData of sampleTasks) {
          await store.addTask(taskData);
        }
      }
    };

    initializeTasks();
  }, []);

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