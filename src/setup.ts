import axios from "axios";

jest.useFakeTimers();

jest.mock("react-native-mmkv", () => {
  return {
    createMMKV: jest.fn(() => {
      let store: Record<string, string> = {};
      return {
        set: (key: string, value: string) => {
          store[key] = value;
        },
        getString: (key: string) => store[key] ?? null,
        delete: (key: string) => {
          delete store[key];
        },
        clearAll: () => {
          store = {};
        },
      };
    }),
  };
});

jest.mock("axios");

const mockedAxios = axios as jest.Mocked<typeof axios>;

const axiosInstance = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  interceptors: {
    request: {
      use: jest.fn(),
      eject: jest.fn(),
      clear: jest.fn(),
    },
    response: {
      use: jest.fn(),
      eject: jest.fn(),
      clear: jest.fn(),
    },
  },
};

mockedAxios.create.mockReturnValue(axiosInstance as any);

jest.mock("@react-native-community/netinfo", () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn(() =>
    Promise.resolve({ isConnected: true })
  ),
}));