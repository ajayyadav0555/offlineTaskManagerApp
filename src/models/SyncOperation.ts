import { Task } from "./Task"

export type OperationType = 'CREATE' | 'UPDATE' | 'DELETE'

export interface SyncOperation {
  id: string            
  taskId: string
  type: OperationType
  payload: Partial<Task>
  timestamp: number
  retryCount: number
  backup?: Task
}
