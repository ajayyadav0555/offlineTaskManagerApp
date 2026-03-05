import NetInfo from '@react-native-community/netinfo';
import { useTaskStore } from '../store/taskStore';

let unsubscribe: (() => void) | null = null;

export const startNetworkMonitoring = () => {
  if (unsubscribe) {
    unsubscribe();
  }

  unsubscribe = NetInfo.addEventListener(state => {
    const isOnline = !!state.isConnected;
    useTaskStore.getState().setOnline(isOnline);
    
    console.log('Network status changed:', isOnline ? 'online' : 'offline');
  });

  NetInfo.fetch().then(state => {
    useTaskStore.getState().setOnline(!!state.isConnected);
  });
};

export const stopNetworkMonitoring = () => {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
};

export const checkNetworkStatus = async (): Promise<boolean> => {
  const state = await NetInfo.fetch();
  return !!state.isConnected;
};