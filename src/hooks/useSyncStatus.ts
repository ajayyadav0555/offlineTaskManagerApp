import { useEffect, useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import { taskStorage } from '../storage/storage';

export const useSyncStatus = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const { isOnline, isLoading, error } = useTaskStore();

  useEffect(() => {
    const interval = setInterval(() => {
      const queue = taskStorage.getPendingSyncOperations();
      setPendingCount(queue.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return {
    isOnline,
    isLoading,
    error,
    pendingCount,
  };
};