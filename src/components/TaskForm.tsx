import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Modal,
    StyleSheet,
} from 'react-native';
import { useTaskStore } from '../store/taskStore';
import { Priority } from '../models/Task';
import {
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Keyboard,
    Platform,
} from 'react-native'
type FormData = {
    title: string;
    description: string;
    priority: Priority;
    dueDate: string;
};

export const TaskForm = () => {
    const [modalVisible, setModalVisible] = useState(false);
    const editingTask = useTaskStore(state => state.editingTask);
    const setEditingTask = useTaskStore(state => state.setEditingTask);
    const updateTask = useTaskStore(state => state.updateTask);




    useEffect(() => {
        if (editingTask) {
            setForm({
                title: editingTask.title,
                description: editingTask.description || '',
                priority: editingTask.priority,
                dueDate: editingTask.dueDate.split('T')[0],
            });
            setModalVisible(true);
        }
    }, [editingTask]);
    const [form, setForm] = useState<FormData>({
        title: '',
        description: '',
        priority: 'Medium',
        dueDate: new Date().toISOString().split('T')[0],
    });

    const addTask = useTaskStore(state => state.addTask);

    const resetForm = () => {
        setForm({
            title: '',
            description: '',
            priority: 'Medium',
            dueDate: new Date().toISOString().split('T')[0],
        });
        setModalVisible(false);
    };


    const handleSubmit = () => {
        if (!form.title.trim()) return;

        if (editingTask) {
            updateTask(editingTask.id, {
                title: form.title.trim(),
                description: form.description.trim(),
                priority: form.priority,
                dueDate: new Date(form.dueDate).toISOString(),
            });

            setEditingTask(null);
        } else {
            addTask({
                title: form.title.trim(),
                description: form.description.trim(),
                priority: form.priority,
                dueDate: new Date(form.dueDate).toISOString(),
                completed: false
            });
        }

        resetForm();
    };

    const priorities: Priority[] = ['Low', 'Medium', 'High'];

    return (
        <>
            <TouchableOpacity
                style={styles.addButton}
                onPress={() => setModalVisible(true)}
            >
                <Text style={styles.addButtonText}>+ New Task</Text>
            </TouchableOpacity>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}>

                    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>

                        <View style={styles.modalOverlay}>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Create New Task</Text>

                                <TextInput
                                    style={styles.input}
                                    placeholder="Task title *"
                                    value={form.title}
                                    onChangeText={text => setForm({ ...form, title: text })}
                                    autoFocus
                                />

                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Description (optional)"
                                    value={form.description}
                                    onChangeText={text => setForm({ ...form, description: text })}
                                    multiline
                                    numberOfLines={3}
                                />

                                <Text style={styles.label}>Priority</Text>
                                <View style={styles.priorityContainer}>
                                    {priorities.map(p => (
                                        <TouchableOpacity
                                            key={p}
                                            style={[
                                                styles.priorityButton,
                                                form.priority === p && styles.priorityButtonActive,
                                            ]}
                                            onPress={() => setForm({ ...form, priority: p })}
                                        >
                                            <Text style={[
                                                styles.priorityButtonText,
                                                form.priority === p && styles.priorityButtonTextActive,
                                            ]}>
                                                {p}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                <Text style={styles.label}>Due Date</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="YYYY-MM-DD"
                                    value={form.dueDate}
                                    onChangeText={text => setForm({ ...form, dueDate: text })}
                                />

                                <View style={styles.buttonContainer}>
                                    <TouchableOpacity
                                        style={[styles.button, styles.cancelButton]}
                                        onPress={() => setModalVisible(false)}
                                    >
                                        <Text style={styles.cancelButtonText}>Cancel</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.button, styles.submitButton]}
                                        onPress={handleSubmit}
                                    >
                                        <Text style={styles.submitButtonText}>Add Task</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </TouchableWithoutFeedback>

                </KeyboardAvoidingView>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    addButton: {
        backgroundColor: '#2196F3',
        padding: 16,
        marginHorizontal: 16,
        marginVertical:8,
        borderRadius: 12,
        alignItems: 'center',
    },
    addButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        marginBottom: 16,
        fontSize: 16,
        backgroundColor: '#f9f9f9',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 8,
        color: '#666',
    },
    priorityContainer: {
        flexDirection: 'row',
        marginBottom: 16,
        gap: 8,
    },
    priorityButton: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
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
    buttonContainer: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 8,
    },
    button: {
        flex: 1,
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#f0f0f0',
    },
    cancelButtonText: {
        color: '#666',
        fontSize: 16,
        fontWeight: '500',
    },
    submitButton: {
        backgroundColor: '#2196F3',
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});