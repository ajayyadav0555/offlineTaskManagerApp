import { StatusBar, StyleSheet, Text, useColorScheme, View } from 'react-native';
import {
    SafeAreaProvider,
    SafeAreaView,
    useSafeAreaInsets,
} from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import { useEffect } from 'react';
import { startNetworkMonitoring, stopNetworkMonitoring } from '../utils/networkMonitor';
import { useTaskStore } from '../store/taskStore';

function App() {
    const isDarkMode = useColorScheme() === 'dark';
const loadData=useTaskStore(state=>state.loadTasks)

    useEffect(() => {
        loadData()
        startNetworkMonitoring();

        return () => {
            stopNetworkMonitoring();
        };
    }, []);
    return (
        <SafeAreaProvider>
            <HomeScreen />
        </SafeAreaProvider>
    );
}


export default App;
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        padding: 20,
        paddingBottom: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#333',
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
});