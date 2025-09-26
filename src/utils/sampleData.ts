import { Task } from '../types';

export const sampleTasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Complete project documentation',
    description: 'Write comprehensive docs for the new feature including API documentation and user guide',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  },
  {
    title: 'Review pull requests',
    description: 'Review and merge pending PRs from the team',
    completed: true,
    priority: 'medium',
    dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
  },
  {
    title: 'Update dependencies',
    description: 'Update all npm packages to latest stable versions',
    completed: false,
    priority: 'low',
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
  },
  {
    title: 'Fix authentication bug',
    description: 'Users are experiencing issues with session timeout',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
  },
  {
    title: 'Team standup meeting',
    description: 'Daily sync with the development team',
    completed: true,
    priority: 'medium',
    dueDate: new Date(),
  },
  {
    title: 'Implement dark mode',
    description: 'Add dark mode support across all screens',
    completed: false,
    priority: 'medium',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
  },
  {
    title: 'Write unit tests',
    description: 'Add unit tests for new authentication module',
    completed: false,
    priority: 'high',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
  },
  {
    title: 'Deploy to staging',
    description: 'Deploy latest changes to staging environment for QA testing',
    completed: false,
    priority: 'medium',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
  },
];