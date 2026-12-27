export type TaskStatus = "todo" | "done" | "wont_do";
export type TaskPriority = 0 | 1 | 2 | 3;
export type RecurrenceType = "fixed" | "after_completion";
export type MissPolicy = "rollover" | "skip";

export const MAX_SUBTASK_DEPTH = 2;
