import { createMMKV, MMKV } from 'react-native-mmkv';
import { Task } from '../models/Task';
import { SyncOperation } from '../models/SyncOperation';



let getstorage: MMKV | null = null;


export const storage = () => {
  if (!getstorage) {
    try {
      getstorage =  createMMKV({
        id: 'task-manager',
        encryptionKey: 'taskmanager1234#',
      });
    } catch (e) {
      console.error("MMKV initialization failed", e);
      return null;
    }
  }
  return getstorage!;
};

export const taskStorage = {
  getTasks: (): Task[] => {
    const tasks = storage()?.getString('tasks');
    return tasks ? JSON.parse(tasks) : [];
  },

  saveTasks: (tasks: Task[]) => {
    storage()?.set('tasks', JSON.stringify(tasks));
  },

  addTask: (task: Task) => {
    const tasks = taskStorage.getTasks();
    tasks.push(task);
    taskStorage.saveTasks(tasks);
  },

  updateTask: (taskId: string, updates: Partial<Task>) => {
    const tasks = taskStorage.getTasks();
    const index = tasks.findIndex(t => t.id === taskId);
    if (index !== -1) {
      tasks[index] = { 
        ...tasks[index], 
        ...updates, 
        updatedAt: new Date().toISOString(),
        isDirty: true 
      };
      taskStorage.saveTasks(tasks);
    }
  },

  deleteTask: (taskId: string) => {
    const tasks = taskStorage.getTasks();
    const index = tasks.findIndex(t => t.id === taskId);
    if (index !== -1) {
      tasks[index] = { 
        ...tasks[index], 
        isDeleted: true, 
        isDirty: true 
      };
      taskStorage.saveTasks(tasks);
    }
  },

  permanentDelete: (taskId: string) => {
    const tasks = taskStorage.getTasks();
    const filtered = tasks.filter(t => t.id !== taskId);
    taskStorage.saveTasks(filtered);
  },

  getSyncQueue: (): SyncOperation[] => {
    const queue = storage()?.getString('sync_queue');
    return queue ? JSON.parse(queue) : [];
  },

  saveSyncQueue: (queue: SyncOperation[]) => {
    storage()?.set('sync_queue', JSON.stringify(queue));
  },

  addSyncOperation: (operation: SyncOperation) => {
    const queue = taskStorage.getSyncQueue();
    queue.push(operation);
    taskStorage.saveSyncQueue(queue);
  },

  removeSyncOperation: (operationId: string) => {
    const queue = taskStorage.getSyncQueue();
    const filtered = queue.filter(op => op.id !== operationId);
    taskStorage.saveSyncQueue(filtered);
  },

  getPendingSyncOperations: (): SyncOperation[] => {
    return taskStorage.getSyncQueue();
  },

  clearSyncQueue: () => {
    taskStorage.saveSyncQueue([]);
  },
};