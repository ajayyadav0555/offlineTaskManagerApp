import { create } from 'zustand';
import { api } from '../services/api';
import { Task, TaskFilters } from '../models/Task';
import { taskStorage } from '../storage/storage';
import { SyncOperation } from '../models/SyncOperation';

interface TaskStore {
    tasks: Task[];
    filters: TaskFilters;
    sortBy: 'dueDate' | 'createdAt';
    isLoading: boolean;
    error: string | null;
    isOnline: boolean;
    setOnline: (status: boolean) => void;
    loadTasks: () => void;
    addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'isDirty' | 'isDeleted'>) => void;
    updateTask: (id: string, updates: Partial<Task>) => void;
    deleteTask: (id: string) => void;
    toggleComplete: (id: string) => void;
    setFilters: (filters: TaskFilters) => void;
    setSortBy: (sortBy: 'dueDate' | 'createdAt') => void;
    syncWithServer: () => Promise<void>;
    clearError: () => void;
    editingTask: Task | null;
    setEditingTask: (task: Task | null) => void;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
    tasks: taskStorage.getTasks(),
    filters: {},
    sortBy: 'dueDate',
    isLoading: false,
    error: null,
    isOnline: true,

    setOnline: (status) => {
        set({ isOnline: status });
        if (status) {
            get().syncWithServer();
        }
    },

    loadTasks: () => {
        const tasks = taskStorage.getTasks();
        set({ tasks });
    },
    addTask: (taskData) => {
        const now = new Date().toISOString();
        const newTask: Task = {
            id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            ...taskData,
            completed: false,
            createdAt: now,
            updatedAt: now,
            isDirty: true,
            isDeleted: false,
        };

        taskStorage.addTask(newTask);

        const syncOp: SyncOperation = {
            id: `sync_${Date.now()}`,
            taskId: newTask.id,
            type: 'CREATE',
            payload: newTask,
            timestamp: Date.now(),
            retryCount: 0,
        };
        taskStorage.addSyncOperation(syncOp);

        set(state => ({
            tasks: [newTask, ...state.tasks],
        }));
        if (get().isOnline) {
            get().syncWithServer();
        }
    },

    updateTask: (id, updates) => {
        const task = get().tasks.find(t => t.id === id);
        if (!task) return;

        const backup = { ...task }
        taskStorage.updateTask(id, updates);
        if (!task.isDeleted) {
            const syncOp: SyncOperation = {
                id: `sync_${Date.now()}`,
                taskId: id,
                type: 'UPDATE',
                payload: updates,
                timestamp: Date.now(),
                retryCount: 0,
                backup
            };
            taskStorage.addSyncOperation(syncOp);
        }

        set(state => ({
            tasks: state.tasks.map(t =>
                t.id === id
                    ? { ...t, ...updates, updatedAt: new Date().toISOString(), isDirty: true }
                    : t
            ),
        }));

        if (get().isOnline) {
            get().syncWithServer();
        }
    },
    editingTask: null,

    setEditingTask: (task) => set({ editingTask: task }),

    deleteTask: (id) => {
        const task = get().tasks.find(t => t.id === id);
        if (!task) return;

        const backup = { ...task }
        taskStorage.deleteTask(id);

        const syncOp: SyncOperation = {
            id: `sync_${Date.now()}`,
            taskId: id,
            type: 'DELETE',
            payload: { id },
            timestamp: Date.now(),
            retryCount: 0,
            backup
        };
        taskStorage.addSyncOperation(syncOp);

        set(state => ({
            tasks: state.tasks.map(t =>
                t.id === id ? { ...t, isDeleted: true, isDirty: true } : t
            ),
        }));

        if (get().isOnline) {
            get().syncWithServer();
        }
    },

    toggleComplete: (id) => {
        const task = get().tasks.find(t => t.id === id);
        if (task) {
            get().updateTask(id, { completed: !task.completed });
        }
    },

    setFilters: (filters) => set({ filters }),

    setSortBy: (sortBy) => set({ sortBy }),

    syncWithServer: async () => {
        const { isOnline, isLoading } = get();

        if (!isOnline) {
            set({ error: 'Cannot sync: offline' });
            return;
        }

        if (isLoading) return;

        const pendingOps = taskStorage.getPendingSyncOperations();
        if (pendingOps.length === 0) return;

        set({ isLoading: true, error: null });

        for (const op of pendingOps) {
            try {
                const retryCount = op.retryCount || 0;

                if (retryCount > 0) {
                    const backoffTime = Math.min(
                        1000 * Math.pow(2, retryCount),
                        30000
                    );
                    await new Promise(resolve =>
                        setTimeout(() => resolve(true), backoffTime)
                    );
                }

                switch (op.type) {
                    case 'CREATE':
                        await api.post('/todos', op.payload);
                        break;

                    case 'UPDATE':
                        try {
                            await api.put(`/todos/${op.taskId}`, op.payload);
                        } catch (error: any) {
                            if (error?.isConflict) {
                                await handleConflict(op, get().tasks);
                            } else {
                                throw error;
                            }
                        }
                        break;

                    case 'DELETE':
                        await api.delete(`/todos/${op.taskId}`);
                        taskStorage.permanentDelete(op.taskId);
                        break;
                }

                taskStorage.removeSyncOperation(op.id);

                if (op.type !== 'DELETE') {
                    taskStorage.updateTask(op.taskId, { isDirty: false });
                }

                set(state => ({
                    tasks: state.tasks
                        .map(t =>
                            t.id === op.taskId
                                ? { ...t, isDirty: false }
                                : t
                        )
                        .filter(t =>
                            !(op.type === 'DELETE' && t.id === op.taskId)
                        )
                }));

            } catch (error) {
                console.log('Sync failed for:', op.id, error);

                op.retryCount = (op.retryCount || 0) + 1;

                if (op.retryCount >= 5) {
                    taskStorage.removeSyncOperation(op.id);

                    if (op.type === 'UPDATE' && op.backup) {
                        taskStorage.updateTask(op.taskId, op.backup);

                        set(state => ({
                            tasks: state.tasks.map(t =>
                                t.id === op.taskId ? op.backup! : t
                            )
                        }));
                    }

                    if (op.type === 'DELETE' && op.backup) {
                        taskStorage.addTask(op.backup);

                        set(state => ({
                            tasks: [op.backup!, ...state.tasks]
                        }));
                    }

                    if (op.type === 'CREATE') {
                        taskStorage.permanentDelete(op.taskId);

                        set(state => ({
                            tasks: state.tasks.filter(
                                t => t.id !== op.taskId
                            )
                        }));
                    }

                    set({ error: 'Failed to sync after 5 attempts' });

                } else {
                    const queue = taskStorage.getSyncQueue();
                    const updatedQueue = queue.map(q =>
                        q.id === op.id ? op : q
                    );
                    taskStorage.saveSyncQueue(updatedQueue);
                }
            }
        }

        set({ isLoading: false });

        const tasks = taskStorage.getTasks();
        const cleanedTasks = tasks.filter(
            t => !(t.isDeleted && !t.isDirty)
        );

        if (cleanedTasks.length !== tasks.length) {
            taskStorage.saveTasks(cleanedTasks);
            set({ tasks: cleanedTasks });
        }
    },
    clearError: () => set({ error: null }),
}));

async function handleConflict(op: SyncOperation, localTasks: Task[]) {
    try {
        const serverResponse = await api.get(`/todos/${op.taskId}`);
        const serverTask = serverResponse.data;

        const localTask = localTasks.find(t => t.id === op.taskId);

        if (localTask && serverTask) {
            const localDate = new Date(localTask.updatedAt).getTime();
            const serverDate = new Date(serverTask.updatedAt).getTime();

            const resolvedTask = localDate > serverDate ? localTask : serverTask;

            await api.put(`/todos/${op.taskId}`, resolvedTask);

            taskStorage.updateTask(op.taskId, resolvedTask);
        }
    } catch (error) {
        console.log('Conflict resolution failed:', error);
        throw error;
    }
}