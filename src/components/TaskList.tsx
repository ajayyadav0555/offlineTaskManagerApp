import React, { useCallback, memo } from 'react';
import { FlatList, View, Text, StyleSheet, ListRenderItem } from 'react-native';
import { TaskItem } from './TaskItem';
import { useFilteredTasks } from '../hooks/useFilteredTasks';
import { Task } from '../models/Task';

const keyExtractor = (item: Task) => item.id;

const renderEmpty = () => (
  <View style={styles.empty}>
    <Text style={styles.emptyText}>No tasks found</Text>
    <Text style={styles.emptySubText}>Add a new task to get started</Text>
  </View>
);

export const TaskList = memo(() => {
  const tasks = useFilteredTasks();

  const renderItem = useCallback<ListRenderItem<Task>>(({ item }) => {
    return <TaskItem task={item} />;
  }, []);

  return (
    <FlatList
      data={tasks}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ListEmptyComponent={renderEmpty}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={tasks.length === 0 ? styles.emptyContainer : styles.list}
      maxToRenderPerBatch={20}
      windowSize={10}
      removeClippedSubviews
      initialNumToRender={15}
      updateCellsBatchingPeriod={50}
    />
  );
});

const styles = StyleSheet.create({
  list: {
    paddingVertical: 8,
    paddingBottom: 20,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
  },
});``