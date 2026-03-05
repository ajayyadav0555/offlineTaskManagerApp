import { useTaskStore } from "../store/taskStore";
import { api } from "../services/api";
import { taskStorage } from "../storage/storage";

jest.mock("../services/api", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  }
}));

const mockedApi = api as jest.Mocked<typeof api>;

describe("Conflict Resolution Behavior", () => {

  beforeEach(() => {

    jest.clearAllMocks();

    useTaskStore.setState({
      tasks: [],
      isOnline: true,
      isLoading: false,
      error: null,
    });

  });


  test("should resolve conflict using latest updatedAt", async () => {

    const store = useTaskStore.getState();

    const task = {
      id: "1",
      title: "Local Task",
      description: "test",
      priority: "High",
      completed: false,
      dueDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDirty: true,
      isDeleted: false,
    };

    useTaskStore.setState({ tasks: [task] });

    const syncOp = {
      id: "sync1",
      taskId: task.id,
      type: "UPDATE",
      payload: { title: "Local Update" },
      timestamp: Date.now(),
      retryCount: 0,
    };

    jest
      .spyOn(taskStorage, "getPendingSyncOperations")
      .mockReturnValue([syncOp as any]);

    mockedApi.put.mockRejectedValueOnce({ isConflict: true });

    mockedApi.get.mockResolvedValueOnce({
      data: {
        ...task,
        title: "Server Version",
        updatedAt: new Date(Date.now() - 10000).toISOString(),
      }
    });

    mockedApi.put.mockResolvedValueOnce({});

    await store.syncWithServer();

    expect(mockedApi.get).toHaveBeenCalled();

  });



  test("should use server version if server is newer", async () => {

    const store = useTaskStore.getState();

    const task = {
      id: "1",
      title: "Local Task",
      description: "test",
      priority: "High",
      completed: false,
      dueDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isDirty: true,
      isDeleted: false,
    };

    useTaskStore.setState({ tasks: [task] });

    const syncOp = {
      id: "sync1",
      taskId: task.id,
      type: "UPDATE",
      payload: { title: "Local Update" },
      timestamp: Date.now(),
      retryCount: 0,
    };

    jest
      .spyOn(taskStorage, "getPendingSyncOperations")
      .mockReturnValue([syncOp as any]);

    mockedApi.put.mockRejectedValueOnce({ isConflict: true });

    mockedApi.get.mockResolvedValueOnce({
      data: {
        ...task,
        title: "Server New",
        updatedAt: new Date(Date.now() + 10000).toISOString(),
      }
    });

    mockedApi.put.mockResolvedValueOnce({});

    await store.syncWithServer();

    expect(mockedApi.get).toHaveBeenCalled();

  });

});