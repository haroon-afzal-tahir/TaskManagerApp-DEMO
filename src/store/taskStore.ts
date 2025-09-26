import { create } from 'zustand';
import { Task, FilterType } from '../types';
import { storageService } from '../utils/storage';

interface TaskStore {
  // State
  tasks: Task[];
  loading: boolean;
  error: string | null;
  filter: FilterType;

  // Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  loadTasks: () => Promise<void>;
  setFilter: (filter: FilterType) => void;
  clearCompleted: () => Promise<void>;
  clearError: () => void;
  getFilteredTasks: () => Task[];
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  // Initial state
  tasks: [],
  loading: false,
  error: null,
  filter: 'all',

  // Add a new task
  addTask: async (taskData) => {
    try {
      const newTask: Task = {
        ...taskData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
        completed: false,
      };

      const updatedTasks = [...get().tasks, newTask];
      set({ tasks: updatedTasks, error: null });
      await storageService.saveTasks(updatedTasks);
    } catch (error) {
      set({ error: 'Failed to add task' });
      console.error('Error adding task:', error);
    }
  },

  // Update an existing task
  updateTask: async (id, updates) => {
    try {
      const updatedTasks = get().tasks.map((task) =>
        task.id === id
          ? { ...task, ...updates, updatedAt: new Date() }
          : task
      );
      set({ tasks: updatedTasks, error: null });
      await storageService.saveTasks(updatedTasks);
    } catch (error) {
      set({ error: 'Failed to update task' });
      console.error('Error updating task:', error);
    }
  },

  // Delete a task
  deleteTask: async (id) => {
    try {
      const updatedTasks = get().tasks.filter((task) => task.id !== id);
      set({ tasks: updatedTasks, error: null });
      await storageService.saveTasks(updatedTasks);
    } catch (error) {
      set({ error: 'Failed to delete task' });
      console.error('Error deleting task:', error);
    }
  },

  // Toggle task completion
  toggleTask: async (id) => {
    try {
      const updatedTasks = get().tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: new Date() }
          : task
      );
      set({ tasks: updatedTasks, error: null });
      await storageService.saveTasks(updatedTasks);
    } catch (error) {
      set({ error: 'Failed to toggle task' });
      console.error('Error toggling task:', error);
    }
  },

  // Load tasks from storage
  loadTasks: async () => {
    try {
      set({ loading: true, error: null });
      const tasks = await storageService.loadTasks();
      set({ tasks, loading: false });
    } catch (error) {
      set({ error: 'Failed to load tasks', loading: false });
      console.error('Error loading tasks:', error);
    }
  },

  // Set filter
  setFilter: (filter) => {
    set({ filter });
  },

  // Clear completed tasks
  clearCompleted: async () => {
    try {
      const updatedTasks = get().tasks.filter((task) => !task.completed);
      set({ tasks: updatedTasks, error: null });
      await storageService.saveTasks(updatedTasks);
    } catch (error) {
      set({ error: 'Failed to clear completed tasks' });
      console.error('Error clearing completed tasks:', error);
    }
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },

  // Get filtered tasks
  getFilteredTasks: () => {
    const { tasks, filter } = get();
    switch (filter) {
      case 'active':
        return tasks.filter((task) => !task.completed);
      case 'completed':
        return tasks.filter((task) => task.completed);
      default:
        return tasks;
    }
  },
}));