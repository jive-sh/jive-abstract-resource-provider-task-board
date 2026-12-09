import { v } from "convex/values";
import { defineProvider, defineResourceType, segmentedId, type ProviderComponentApi } from "jive-abstract-connector";

const BOARD = /^[A-Za-z0-9_-]+$/;
const boardId = segmentedId({ parts: [{ name: "board", allowed: BOARD }], ignoresCase: true, reach: "board" });
const taskId = segmentedId({ parts: [{ name: "board", allowed: BOARD }, { name: "key", allowed: /^[A-Za-z0-9_-]+$/ }], ignoresCase: true, reach: "board" });

/** A task's id is "<board>/<the board's own key>"; a board's id is the board's key. */

/** A task board: the boards a system holds and the tasks on each. */
export const taskBoard = defineProvider({
  kind: "task-board",
  resourceTypes: {
    board: defineResourceType({
      module: "boards",
      label: "Boards",
      description: "Boards that hold tasks",
      spec: v.object({ name: v.string() }),
      resource: v.object({ id: v.string(), name: v.string(), url: v.string() }),
      changes: v.object({ name: v.optional(v.string()) }),
      parent: v.object({}),
      // A board's key is the host's to give, so there is no id to check a grant on before it exists: `create` is refused.
      id: boardId,
      createdIn: { id: boardId, read: () => null, write: (spec) => spec },
      listedIn: { id: null, read: () => "everything", write: (parent) => parent },
      idAfter: () => "unchanged",
      permissions: ["read", "write"],
      requires: { create: "write", get: "read", list: "read", update: "write", remove: "write" },
      operations: {},
    }),
    task: defineResourceType({
      module: "tasks",
      label: "Tasks",
      description: "Tasks on each board",
      spec: v.object({ board: v.string(), title: v.string(), description: v.optional(v.string()) }),
      resource: v.object({
        id: v.string(),
        /** The board's own name for the task, e.g. "ABC-12". */
        key: v.string(),
        board: v.string(),
        title: v.string(),
        description: v.union(v.string(), v.null()),
        /** What the board calls the task's status, e.g. "In Progress". */
        status: v.string(),
        assignee: v.union(v.string(), v.null()),
        url: v.string(),
        updatedAt: v.number(),
      }),
      changes: v.object({ title: v.optional(v.string()), description: v.optional(v.string()), status: v.optional(v.string()) }),
      parent: v.object({ board: v.string() }),
      id: taskId,
      createdIn: { id: boardId, read: ({ board }) => boardId.parse(board), write: (spec, { parts }) => ({ ...spec, board: parts["board"]! }) },
      listedIn: { id: boardId, read: ({ board }) => boardId.parse(board), write: (parent, { parts }) => ({ ...parent, board: parts["board"]! }) },
      idAfter: () => "unchanged",
      permissions: ["read", "write"],
      requires: { create: "write", get: "read", list: "read", update: "write", remove: "write" },
      operations: {},
    }),
  },
});

/** The functions a task board connector exposes, as the build checks them. */
export type TaskBoardComponentApi<Name extends string | undefined = string | undefined> = ProviderComponentApi<typeof taskBoard, Name>;
