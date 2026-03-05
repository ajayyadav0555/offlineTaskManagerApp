import { useTaskStore } from "../store/taskStore";
import { api } from "../services/api";

jest.mock("../services/api", () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  }
}));

const mockedApi = api as jest.Mocked<typeof api>;

describe("Synchronization Logic", () => {

  beforeEach(() => {
    jest.clearAllMocks();

    const state = useTaskStore.getState();
    state.tasks = [];
    state.syncQueue = [];
  });

  test("should sync queued create when back online", async () => {

    useTaskStore.getState().setOnline(false);

    await useTaskStore.getState().addTask({
      id: "1",
      title: "Offline task",
      completed: false,
    });

    mockedApi.post.mockResolvedValueOnce({ data: {} });

    useTaskStore.getState().setOnline(true);

    await useTaskStore.getState().syncWithServer();

    const state = useTaskStore.getState();

    expect(mockedApi.post).toHaveBeenCalled();
    expect(state.tasks[0].isDirty).toBe(false);

  });


  test("should sync update operation", async () => {

    useTaskStore.getState().setOnline(false);

    await useTaskStore.getState().addTask({
      id: "2",
      title: "Initial Task",
      completed: false,
    });

    await useTaskStore.getState().updateTask("2", {
      title: "Updated Task",
    });

    mockedApi.put.mockResolvedValueOnce({ data: {} });

    useTaskStore.getState().setOnline(true);

    await useTaskStore.getState().syncWithServer();

    const updated = useTaskStore.getState().tasks[0];

    expect(mockedApi.put).toHaveBeenCalled();
    expect(updated.isDirty).toBe(false);

  });


  test("should sync delete operation", async () => {

    useTaskStore.getState().setOnline(false);

    await useTaskStore.getState().addTask({
      id: "3",
      title: "Delete task",
      completed: false,
    });

    await useTaskStore.getState().deleteTask("3");

    mockedApi.delete.mockResolvedValueOnce({ data: {} });

    useTaskStore.getState().setOnline(true);

    await useTaskStore.getState().syncWithServer();

    const state = useTaskStore.getState();

    expect(mockedApi.delete).toHaveBeenCalled();

  });

});