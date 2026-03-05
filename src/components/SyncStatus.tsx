import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSyncStatus } from '../hooks/useSyncStatus';

export const SyncStatus = () => {
  const { isOnline, isLoading, error, pendingCount } = useSyncStatus();

  if (!isOnline) {
    return (
      <View style={[styles.container, styles.offline]}>
        <Text style={styles.text}>📴 Offline</Text>
        {pendingCount > 0 && (
          <Text style={styles.subText}>{pendingCount} pending</Text>
        )}
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={[styles.container, styles.syncing]}>
        <Text style={styles.text}>🔄 Syncing...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.error]}>
        <Text style={styles.text}>⚠️ {error}</Text>
      </View>
    );
  }

  if (pendingCount > 0) {
    return (
      <View style={[styles.container, styles.pending]}>
        <Text style={styles.text}>⏳ {pendingCount} pending</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.online]}>
      <Text style={styles.text}>🟢 All synced</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  offline: { backgroundColor: '#ff6b6b' },
  syncing: { backgroundColor: '#4ecdc4' },
  pending: { backgroundColor: '#ffb347' },
  online: { backgroundColor: '#95e1d3' },
  error: { backgroundColor: '#ff4444' },
  text: { color: 'white', fontWeight: '600', fontSize: 14 },
  subText: { color: 'white', fontSize: 12, marginLeft: 8 },
});