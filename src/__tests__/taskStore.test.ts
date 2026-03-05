import { useTaskStore } from "../store/taskStore"

describe("TaskStore State Management", () => {
  beforeEach(() => {
    useTaskStore.setState({
      tasks: [],
      filters: {},
      sortBy: "dueDate",
      isLoading: false,
      error: null,
      isOnline: false,
      editingTask: null
    })
  })

  it("should initialize with empty tasks", () => {
    const state = useTaskStore.getState()
    expect(state.tasks).toEqual([])
  })

  it("should add a task", () => {
    const { addTask } = useTaskStore.getState()

    addTask({
      title: "Test Task",
      description: "Test",
      priority: "High",
      completed: false,
      dueDate: new Date().toISOString()
    })

    const state = useTaskStore.getState()

    expect(state.tasks.length).toBe(1)
    expect(state.tasks[0].title).toBe("Test Task")
    expect(state.tasks[0].isDirty).toBe(true)
    expect(state.tasks[0].isDeleted).toBe(false)
  })

  it("should prepend newly created task", () => {
    const store = useTaskStore.getState()

    store.addTask({
      title: "Task 1",
      description: "A",
      priority: "High",
      completed: false,
      dueDate: new Date().toISOString()
    })

    store.addTask({
      title: "Task 2",
      description: "B",
      priority: "Low",
      completed: false,
      dueDate: new Date().toISOString()
    })

    const tasks = useTaskStore.getState().tasks

    expect(tasks.length).toBe(2)
    expect(tasks[0].title).toBe("Task 2")
  })

  it("should update a task", () => {
    const store = useTaskStore.getState()

    store.addTask({
      title: "Old",
      description: "Test",
      priority: "High",
      completed: false,
      dueDate: new Date().toISOString()
    })

    const task = useTaskStore.getState().tasks[0]

    store.updateTask(task.id, { title: "Updated" })

    const updated = useTaskStore.getState().tasks[0]

    expect(updated.title).toBe("Updated")
    expect(updated.isDirty).toBe(true)
  })

  it("should not update non existing task", () => {
    const store = useTaskStore.getState()

    store.updateTask("invalid", { title: "X" })

    const tasks = useTaskStore.getState().tasks

    expect(tasks.length).toBe(0)
  })

  it("should soft delete task", () => {
    const store = useTaskStore.getState()

    store.addTask({
      title: "Delete Me",
      description: "Test",
      priority: "High",
      completed: false,
      dueDate: new Date().toISOString()
    })

    const task = useTaskStore.getState().tasks[0]

    store.deleteTask(task.id)

    const deleted = useTaskStore.getState().tasks[0]

    expect(deleted.isDeleted).toBe(true)
    expect(deleted.isDirty).toBe(true)
  })

  it("should not delete non existing task", () => {
    const store = useTaskStore.getState()

    store.deleteTask("invalid")

    const tasks = useTaskStore.getState().tasks

    expect(tasks.length).toBe(0)
  })

  it("should toggle complete status", () => {
    const store = useTaskStore.getState()

    store.addTask({
      title: "Complete Me",
      description: "Test",
      priority: "High",
      completed: false,
      dueDate: new Date().toISOString()
    })

    const task = useTaskStore.getState().tasks[0]

    store.toggleComplete(task.id)

    const updated = useTaskStore.getState().tasks[0]

    expect(updated.completed).toBe(true)
  })

  it("should set filters", () => {
    const { setFilters } = useTaskStore.getState()

    setFilters({ priority: ["High"] })

    const state = useTaskStore.getState()

    expect(state.filters.priority).toContain("High")
  })

  it("should set sorting", () => {
    const { setSortBy } = useTaskStore.getState()

    setSortBy("createdAt")

    const state = useTaskStore.getState()

    expect(state.sortBy).toBe("createdAt")
  })

  it("should set editing task", () => {
    const store = useTaskStore.getState()

    store.addTask({
      title: "Edit",
      description: "Test",
      priority: "Low",
      completed: false,
      dueDate: new Date().toISOString()
    })

    const task = useTaskStore.getState().tasks[0]

    store.setEditingTask(task)

    const state = useTaskStore.getState()

    expect(state.editingTask?.id).toBe(task.id)
  })

  it("should clear editing task", () => {
    const { setEditingTask } = useTaskStore.getState()

    setEditingTask(null)

    const state = useTaskStore.getState()

    expect(state.editingTask).toBeNull()
  })

  it("should update online status", () => {
    const { setOnline } = useTaskStore.getState()

    setOnline(true)

    const state = useTaskStore.getState()

    expect(state.isOnline).toBe(true)
  })

  it("should clear error", () => {
    useTaskStore.setState({ error: "Test error" })

    const { clearError } = useTaskStore.getState()

    clearError()

    const state = useTaskStore.getState()

    expect(state.error).toBeNull()
  })
})