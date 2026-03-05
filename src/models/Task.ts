
export type Priority = 'Low' | 'Medium' | 'High';


export interface Task {
  id: string
  title: string
  description: string
  priority: Priority
  dueDate: string
  completed: boolean
  createdAt: string
  updatedAt: string
  isDirty?: boolean
  isDeleted?: boolean
}

export interface TaskFilters {
  priority?: Priority[];
  completed?: boolean;
}
