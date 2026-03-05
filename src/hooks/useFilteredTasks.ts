import { useMemo } from "react"
import { useTaskStore } from "../store/taskStore"

export const useFilteredTasks = () => {
    const { tasks, filters, sortBy } = useTaskStore()

    return useMemo(() => {
        let result = tasks.filter(t => !t.isDeleted)

        if (filters.priority && filters.priority.length > 0) {
            result = result.filter(t => filters.priority?.includes(t.priority))
        }
        if (filters.completed !== undefined) {
            result = result.filter(t => t.completed === filters.completed);
        }

        result.sort((a, b) => {
            const aValue = new Date(a[sortBy]).getTime();
            const bValue = new Date(b[sortBy]).getTime();
            return aValue - bValue;
        });

        return result;


    }, [tasks, filters, sortBy])

}