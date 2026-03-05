import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../models/Task';

interface Props {
  task: Task;
}

const priorityColors = {
  Low: '#4CAF50',
  Medium: '#FF9800',
  High: '#F44336',
};

export const TaskItem = ({ task }: Props) => {
  const toggleComplete = useTaskStore(state => state.toggleComplete);
  const deleteTask = useTaskStore(state => state.deleteTask);
  const setEditingTask = useTaskStore(state => state.setEditingTask);
  return (
  <View
    style={[styles.container, task.completed && styles.completed]}
  >
    <TouchableOpacity
      style={styles.checkbox}
      onPress={() => toggleComplete(task.id)}
    >
      <Text style={styles.checkboxText}>
        {task.completed ? '✓' : '○'}
      </Text>
    </TouchableOpacity>

    <View style={styles.content}>
      <Text style={[styles.title, task.completed && styles.completedText]}>
        {task.title}
      </Text>

      {task.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {task.description}
        </Text>
      ) : null}

      <View style={styles.metadata}>
        <Text style={styles.dueDate}>
          {new Date(task.dueDate).toLocaleDateString()}
        </Text>

        <View
          style={[
            styles.priority,
            { backgroundColor: priorityColors[task.priority] }
          ]}
        >
          <Text style={styles.priorityText}>{task.priority}</Text>
        </View>

        {task.isDirty && (
          <Text style={styles.dirty}>⏳</Text>
        )}
      </View>
    </View>

    <View style={styles.actions}>
      {!task.completed && (
        <TouchableOpacity onPress={() => setEditingTask(task)}>
          <Text style={{ fontSize: 20, color: '#2196F3' }}>✏️</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => deleteTask(task.id)}>
        <Text style={{ fontSize: 20, color: '#F44336' }}>🗑️</Text>
      </TouchableOpacity>
    </View>
  </View>
);
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  completed: {
    opacity: 0.7,
    backgroundColor: '#f8f8f8',
  },
  checkbox: {
    marginRight: 12,
    justifyContent: 'center',
  },
  checkboxText: {
    fontSize: 24,
    color: '#2196F3',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dueDate: {
    fontSize: 12,
    color: '#999',
  },
  priority: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  dirty: {
    fontSize: 14,
    color: '#FF9800',
  },
  deleteButton: {
    marginLeft: 12,
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: 24,
    color: '#F44336',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  }
});
