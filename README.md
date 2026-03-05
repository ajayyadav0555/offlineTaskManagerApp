React Native Offline-First Task Manager
Overview

This is a React Native Task Manager application with full offline support and background synchronization. The app demonstrates production-ready engineering practices, including:

Modular architecture with clear separation of concerns

Offline-first persistence using MMKV

State management via Zustand

Optimistic updates with rollback on failure

Conflict resolution using Last-Write-Wins (LWW)

Performance optimization for 5,000+ tasks

Comprehensive testing for state and synchronization logic

The goal is to provide a robust, maintainable, and performant task management experience under realistic constraints.





Architecture Overview

The project follows a layered and modular architecture to ensure scalability and maintainability:

src/
 ├─ components/       # UI components (TaskItem, TaskList, Filters)
 ├─ hooks/            # Custom hooks (useFilteredTasks, useSync)
 ├─ models/           # TypeScript models (Task, SyncOperation)
 ├─ state/            # Zustand state management stores
 ├─ storage/          # MMKV local persistence
 ├─ services/         # Network & sync services
 ├─ utils/            # Helpers (UUID, date formatting)
 ├─ App.tsx           # App entry point
 └─ index.tsx



Key Layers

UI Layer: Functional React Native components optimized using React.memo and selective dependency tracking to reduce unnecessary re-renders.

State Layer: Zustand manages global state with fine-grained subscriptions to optimize performance.

Data Layer: MMKV provides ultra-fast local storage for offline persistence.

Sync Layer: Handles background synchronization, exponential backoff retries, and conflict resolution.



Offline-First & Synchronization Strategy
Offline Support

The app functions completely without internet access.

All tasks and operations are persisted locally using MMKV.

Optimistic updates ensure that the UI reflects changes instantly.

All create, update, and delete operations are optimistically updated in the UI. If the server rejects the operation during sync, the changes are automatically rolled back to maintain consistency.

Any changes made offline are queued and automatically synchronized once connectivity is restored.

Synchronization Flow

Detect network availability.

Push pending local changes to the server.

Pull the latest tasks from the server.

Resolve conflicts using the defined strategy.

Update local state and UI.

Retry failed sync operations using exponential backoff.

The app displays a sync status indicator next to each task, so users can see whether the task is pending, syncing, failed, or up-to-date.




Conflict Resolution

Strategy: Last-Write-Wins (LWW) based on the updatedAt timestamp.

Rationale: This approach is simple, deterministic, and requires minimal user intervention.

Trade-offs:

Pros: Predictable, easy to implement, and simple to test.

Cons: Simultaneous edits may overwrite changes without notification.

Trade-offs Made:

LWW conflict resolution is simple but may overwrite edits silently.

Zustand was chosen over Redux for simplicity and minimal boilerplate.

Future Improvements:

Implement manual conflict merge UI.

Add recurring tasks and undo delete functionality.

Integrate background sync using react-native-background-fetch.

Support extremely large datasets (>50k tasks).




Implementation Example:

if (localTask.updatedAt > serverTask.updatedAt) {
  pushToServer(localTask);
} else {
  updateLocalTask(serverTask);
}





Performance Optimizations

Large Dataset Handling (5,000+ tasks):

FlatList with getItemLayout and virtualized rendering reduces memory usage.

Minimized Re-renders:

React.memo for TaskItem

Zustand selectors for fine-grained subscriptions

useMemo for filtering and sorting

Optimistic UI Updates: Immediate feedback ensures smooth UX.

MMKV: Provides fast synchronous storage for large datasets.





State Management

Zustand was chosen because:

It is lightweight and minimal in boilerplate.

Fully compatible with TypeScript.

Supports offline persistence middleware.

Allows fine-grained subscriptions, avoiding unnecessary re-renders.






Error Handling

Network failures: Retries using exponential backoff and provides user feedback.

Sync failures: Partial failures are handled gracefully.

Corrupt local data: Validates MMKV data on load.

Rollback mechanism: Failed server operations revert local state to ensure consistency.





Testing

Unit tests cover:

State management logic

Offline queue and synchronization behavior

Conflict resolution scenarios

Example Jest Test:

test('adds a task and pushes to server', async () => {
  const task = createTask({ title: 'Test Task' });
  store.addTask(task);
  await syncService.pushPending();
  expect(store.tasks).toContainEqual(task);
});






Instructions to Run the Project
Prerequisites

Node.js ≥18.x and npm/yarn installed

React Native CLI configured

Physical device or emulator

Git installed

Setup

Clone repository:

git remote add origin https://github.com/ajayyadav0555/offlineTaskManagerApp.git
cd offlineTaskManagerApp


Install dependencies:

npm install
# or
yarn install


iOS Setup (Mac only):

cd ios
pod install
cd ..



Run Metro Bundler:

npx react-native start



Run on device:

Android:

npx react-native run-android



iOS:

npx react-native run-ios