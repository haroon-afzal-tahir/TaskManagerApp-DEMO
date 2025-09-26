export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
}

export interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

export type PriorityConfig = {
  low: { color: string; label: string };
  medium: { color: string; label: string };
  high: { color: string; label: string };
};

export type FilterType = 'all' | 'active' | 'completed';