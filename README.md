# jive-abstract-resource-provider-task-board

The Jive resource provider for task boards. It defines what every task board looks like to Jive: its resource types
(boards and the tasks on each), the fields each one takes and returns, the permissions a grant can give on it, and the
functions a connector exposes for it. A connector for a real system, such as `jive-connector-jira`, implements it, so
an organization's workflows read and change tasks the same way on every board, and the Jive app shows the same names for
these resources on every task board connector's page.

This package is a library with no sign-in and no CLI. Signing in, the gate that checks every call, and the
`jive-connector` CLI that builds a connector belong to
[jive-abstract-connector](https://github.com/jive-sh/jive-abstract-connector), which defines `defineProvider` and
`defineConnector`.

## Resource types

| Type | Label | Module | Is | Permissions |
| --- | --- | --- | --- | --- |
| `board` | Boards | `boards` | A board that holds tasks | `read` (get, list), `write` (update, remove) |
| `task` | Tasks | `tasks` | A task on a board, with its title, description, status and assignee | `read` (get, list), `write` (create, update, remove) |

A board's id is its key. A task's id is `<board>/<the board's key for the task>`, such as `ABC/ABC-12`.
A grant on a board doesn't grant access to its tasks. Board creation is refused because the host assigns the key
only after creation.

To read one task, a workflow declares a named `task` with `read` permission. The workflow's organization binds
that name to a task such as `ABC/ABC-12` on its own task board connector.

The definition is in `src/internal/public/task-board.ts`.

## Implementing it

A connector lists this provider with every other provider its account offers, under one sign-in:

```ts
import { defineConnector } from "jive-abstract-connector";
import { taskBoard } from "jive-abstract-resource-provider-task-board";

export const connector = defineConnector({ providers: [taskBoard], system });
```

Its component then exposes `TaskBoardComponentApi`, and the connector's build fails when the component's functions
differ from it.
