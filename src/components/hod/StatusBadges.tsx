import { cn } from "@/lib/utils";
import type { PriorityLevel, QueryStatus, TaskStatus, TransferStatus, WorkloadLevel } from "@/types/hod";

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  Low: "bg-muted text-muted-foreground",
  Normal: "bg-info-soft text-info",
  High: "bg-warning-soft text-warning",
  Urgent: "bg-destructive-soft text-destructive",
};

const QUERY_STATUS_STYLES: Record<QueryStatus, string> = {
  New: "bg-info-soft text-info",
  Assigned: "bg-teal-soft text-teal",
  "In Progress": "bg-teal-soft text-teal",
  "Waiting for Information": "bg-warning-soft text-warning",
  "Under Review": "bg-secondary text-secondary-foreground",
  Escalated: "bg-destructive-soft text-destructive",
  Resolved: "bg-success-soft text-success",
};

const TASK_STATUS_STYLES: Record<TaskStatus, string> = {
  Pending: "bg-warning-soft text-warning",
  "In Progress": "bg-info-soft text-info",
  Completed: "bg-success-soft text-success",
};

const WORKLOAD_STYLES: Record<WorkloadLevel, string> = {
  Low: "bg-success-soft text-success",
  Balanced: "bg-teal-soft text-teal",
  High: "bg-warning-soft text-warning",
  Overloaded: "bg-destructive-soft text-destructive",
};

const TRANSFER_STYLES: Record<TransferStatus, string> = {
  "Pending Approval": "bg-warning-soft text-warning",
  "Transfer Requested": "bg-info-soft text-info",
  Accepted: "bg-teal-soft text-teal",
  Rejected: "bg-destructive-soft text-destructive",
  Completed: "bg-success-soft text-success",
};

export function PriorityBadge({ priority, className }: { priority: PriorityLevel; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold", PRIORITY_STYLES[priority], className)}>
      {priority}
    </span>
  );
}

export function QueryStatusBadge({ status, className }: { status: QueryStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold", QUERY_STATUS_STYLES[status], className)}>
      {status}
    </span>
  );
}

export function TaskStatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold", TASK_STATUS_STYLES[status], className)}>
      {status}
    </span>
  );
}

export function WorkloadBadge({ level, className }: { level: WorkloadLevel; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold", WORKLOAD_STYLES[level], className)}>
      {level}
    </span>
  );
}

export function TransferStatusBadge({ status, className }: { status: TransferStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold", TRANSFER_STYLES[status], className)}>
      {status}
    </span>
  );
}