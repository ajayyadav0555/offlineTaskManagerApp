import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { useTaskStore } from '../store/taskStore';
import { Priority } from '../models/Task';

export const TaskFilters = () => {
    const [expanded, setExpanded] = useState(false);
    const { filters, setFilters, sortBy, setSortBy } = useTaskStore();

    const togglePriority = (priority: Priority) => {
        const current = filters.priority || [];
        const updated = current.includes(priority)
            ? current.filter(p => p !== priority)
            : [...current, priority];

        setFilters({
            ...filters,
            priority: updated.length > 0 ? updated : undefined,
        });
    };

    const toggleCompleted = () => {
        setFilters({
            ...filters,
            completed: filters.completed === undefined ? true :
                filters.completed === true ? false : undefined,
        });
    };

    const clearFilters = () => {
        setFilters({});
    };

    const priorities: Priority[] = ['Low', 'Medium', 'High'];

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.header}
                onPress={() => setExpanded(!expanded)}
            >
                <Text style={styles.headerText}>
                    {expanded ? '▲ Hide Filters' : '▼ Show Filters'}
                </Text>
                {!expanded && (filters.priority || filters.completed !== undefined) && (
                    <View style={styles.activeDot} />
                )}
            </TouchableOpacity>

            {expanded && (
                <View style={styles.content}>
                    <Text style={styles.label}>Priority</Text>
                    <View style={styles.priorityContainer}>
                        {priorities.map(p => (
                            <TouchableOpacity
                                key={p}
                                style={[
                                    styles.priorityButton,
                                    filters.priority?.includes(p) && styles.priorityButtonActive,
                                ]}
                                onPress={() => togglePriority(p)}
                            >
                                <Text style={[
                                    styles.priorityButtonText,
                                    filters.priority?.includes(p) && styles.priorityButtonTextActive,
                                ]}>
                                    {p}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Text style={styles.label}>Status</Text>
                    <TouchableOpacity
                        style={[
                            styles.statusButton,
                            filters.completed !== undefined && styles.statusButtonActive,
                        ]}
                        onPress={toggleCompleted}
                    >
                        <Text style={[
                            styles.statusButtonText,
                            filters.completed !== undefined && styles.statusButtonTextActive,
                        ]}>
                            {filters.completed === undefined ? 'All Tasks' :
                                filters.completed ? 'Completed' : 'Pending'}
                        </Text>
                    </TouchableOpacity>

                    <Text style={styles.label}>Sort By</Text>
                    <View style={styles.sortContainer}>
                        <TouchableOpacity
                            style={[
                                styles.sortButton,
                                sortBy === 'dueDate' && styles.sortButtonActive,
                            ]}
                            onPress={() => setSortBy('dueDate')}
                        >
                            <Text style={[
                                styles.sortButtonText,
                                sortBy === 'dueDate' && styles.sortButtonTextActive,
                            ]}>
                                Due Date
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.sortButton,
                                sortBy === 'createdAt' && styles.sortButtonActive,
                            ]}
                            onPress={() => setSortBy('createdAt')}
                        >
                            <Text style={[
                                styles.sortButtonText,
                                sortBy === 'createdAt' && styles.sortButtonTextActive,
                            ]}>
                                Created
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {(filters.priority || filters.completed !== undefined) && (
                        <TouchableOpacity
                            style={styles.clearButton}
                            onPress={clearFilters}
                        >
                            <Text style={styles.clearButtonText}>Clear Filters</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginBottom: 8,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    header: {
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerText: {
        color: '#2196F3',
        fontWeight: '500',
        fontSize: 14,
    },
    activeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ea770bff',
        marginLeft: 8,
    },
    content: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#666',
        marginBottom: 8,
        marginTop: 12,
    },
    priorityContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    priorityButton: {
        flex: 1,
        padding: 10,
        borderRadius: 6,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
    },
    priorityButtonActive: {
        backgroundColor: '#2196F3',
    },
    priorityButtonText: {
        fontSize: 14,
        color: '#666',
    },
    priorityButtonTextActive: {
        color: '#fff',
        fontWeight: '500',
    },
    statusButton: {
        padding: 12,
        borderRadius: 6,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
    },
    statusButtonActive: {
        backgroundColor: '#2196F3',
    },
    statusButtonText: {
        fontSize: 14,
        color: '#666',
    },
    statusButtonTextActive: {
        color: '#fff',
        fontWeight: '500',
    },
    sortContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    sortButton: {
        flex: 1,
        padding: 12,
        borderRadius: 6,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
    },
    sortButtonActive: {
        backgroundColor: '#2196F3',
    },
    sortButtonText: {
        fontSize: 14,
        color: '#666',
    },
    sortButtonTextActive: {
        color: '#fff',
        fontWeight: '500',
    },
    clearButton: {
        marginTop: 16,
        padding: 12,
        borderRadius: 6,
        backgroundColor: '#ff6b6b',
        alignItems: 'center',
    },
    clearButtonText: {
        color: '#fff',
        fontWeight: '500',
    },
});