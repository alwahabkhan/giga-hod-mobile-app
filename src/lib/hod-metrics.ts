import type { Employee, QueryItem, TaskItem, WorkloadLevel } from "@/types/hod";

export const REFERENCE_TODAY = "2026-11-25";

export function isQueryOverdue(query: QueryItem, today = REFERENCE_TODAY): boolean {
  if (query.status === "Resolved") return false;
  return query.dueDate < today;
}

export function isTaskOverdue(task: TaskItem, today = REFERENCE_TODAY): boolean {
  if (task.status === "Completed") return false;
  return task.dueDate < today;
}

export function getDepartmentQueryStats(queries: QueryItem[], today = REFERENCE_TODAY) {
  const total = queries.length;
  const unassigned = queries.filter((q) => q.assignedEmployeeId === null && q.status !== "Resolved").length;
  const pending = queries.filter(
    (q) => q.status === "New" || q.status === "Assigned" || q.status === "Waiting for Information" || q.status === "Under Review",
  ).length;
  const inProgress = queries.filter((q) => q.status === "In Progress").length;
  const escalated = queries.filter((q) => q.status === "Escalated").length;
  const overdue = queries.filter((q) => isQueryOverdue(q, today)).length;
  const resolved = queries.filter((q) => q.status === "Resolved").length;

  return { total, unassigned, pending, inProgress, escalated, overdue, resolved };
}

export function getDepartmentTaskStats(tasks: TaskItem[], today = REFERENCE_TODAY) {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const overdue = tasks.filter((t) => isTaskOverdue(t, today)).length;
  return { total, pending, inProgress, completed, overdue };
}

export interface EmployeeWorkloadSummary {
  employee: Employee;
  assignedQueries: number;
  pendingQueries: number;
  inProgressQueries: number;
  overdueQueries: number;
  activeTasks: number;
  overdueTasks: number;
  completedTasks: number;
  loadScore: number;
  loadPercent: number;
  level: WorkloadLevel;
}

export function computeEmployeeWorkload(
  employee: Employee,
  queries: QueryItem[],
  tasks: TaskItem[],
  today = REFERENCE_TODAY,
): EmployeeWorkloadSummary {
  const empQueries = queries.filter((q) => q.assignedEmployeeId === employee.id);
  const activeQueries = empQueries.filter((q) => q.status !== "Resolved");
  const pendingQueries = activeQueries.filter((q) => q.status !== "In Progress").length;
  const inProgressQueries = activeQueries.filter((q) => q.status === "In Progress").length;
  const overdueQueries = activeQueries.filter((q) => isQueryOverdue(q, today)).length;

  const empTasks = tasks.filter((t) => t.assignedEmployeeId === employee.id);
  const activeTasks = empTasks.filter((t) => t.status !== "Completed").length;
  const overdueTasks = empTasks.filter((t) => isTaskOverdue(t, today)).length;
  const completedTasks = empTasks.filter((t) => t.status === "Completed").length;

  const loadScore = activeQueries.length * 2 + activeTasks + (overdueQueries + overdueTasks) * 2;
  const loadPercent = Math.min(100, Math.max(12, Math.round((loadScore / 10) * 100)));

  let level: WorkloadLevel = "Low";
  if (loadScore >= 8 || overdueQueries + overdueTasks >= 2) {
    level = "Overloaded";
  } else if (loadScore >= 5) {
    level = "High";
  } else if (loadScore >= 3) {
    level = "Balanced";
  }

  return {
    employee,
    assignedQueries: activeQueries.length,
    pendingQueries,
    inProgressQueries,
    overdueQueries,
    activeTasks,
    overdueTasks,
    completedTasks,
    loadScore,
    loadPercent,
    level,
  };
}

export function formatShortDate(isoDate: string): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const year = parts[0] ?? "";
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const month = months[monthIndex] ?? parts[1];
  return `${day} ${month} ${year}`;
}