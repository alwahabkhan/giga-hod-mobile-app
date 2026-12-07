import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Megaphone,
  PlusCircle,
  ShieldAlert,
  UserCheck,
  Users,
} from "lucide-react";
import { useHod } from "@/context/HodContext";
import {
  computeEmployeeWorkload,
  formatShortDate,
  getDepartmentQueryStats,
  isQueryOverdue,
} from "@/lib/hod-metrics";
import { PriorityBadge, WorkloadBadge } from "@/components/hod/StatusBadges";
import { AssignQuerySheet } from "@/components/hod/QueryActionSheets";
import type { QueryFilterTab, QueryItem } from "@/types/hod";

export function HomeTab({
  onQuickCreateTask,
  onQuickBroadcast,
}: {
  onQuickCreateTask: () => void;
  onQuickBroadcast: () => void;
}) {
  const {
    department,
    employees,
    queries,
    tasks,
    events,
    navigateToFilteredQueries,
    setActiveTab,
    openQuery,
    openEmployee,
  } = useHod();
  const [assignTarget, setAssignTarget] = useState<QueryItem | null>(null);

  const stats = getDepartmentQueryStats(queries);
  const workloads = employees.map((emp) => computeEmployeeWorkload(emp, queries, tasks));
  const availableCount = workloads.filter((w) => w.level === "Low" || w.level === "Balanced").length;
  const pendingEmpCount = workloads.filter((w) => w.assignedQueries > 0).length;
  const overdueEmpCount = workloads.filter((w) => w.overdueQueries > 0 || w.overdueTasks > 0).length;

  const attentionItems = queries
    .filter(
      (q) =>
        q.status === "Escalated" ||
        isQueryOverdue(q) ||
        (q.assignedEmployeeId === null && (q.priority === "High" || q.priority === "Urgent")),
    )
    .slice(0, 4);

  const firstUnassigned = queries.find((q) => q.assignedEmployeeId === null && q.status !== "Resolved") ?? queries[0] ?? null;

  const statCards: { label: string; value: number; filter: QueryFilterTab; tone: string }[] = [
    { label: "Total Queries", value: stats.total, filter: "All", tone: "text-primary bg-secondary" },
    { label: "Unassigned", value: stats.unassigned, filter: "Unassigned", tone: "text-warning bg-warning-soft" },
    { label: "Pending", value: stats.pending, filter: "Assigned", tone: "text-info bg-info-soft" },
    { label: "In Progress", value: stats.inProgress, filter: "In Progress", tone: "text-teal bg-teal-soft" },
    { label: "Overdue", value: stats.overdue, filter: "Overdue", tone: "text-destructive bg-destructive-soft" },
    { label: "Resolved", value: stats.resolved, filter: "Resolved", tone: "text-success bg-success-soft" },
  ];

  return (
    <div className="space-y-5 px-5 py-4">
      {/* Greeting Banner */}
      <section className="rounded-[28px] bg-navy-gradient p-5 text-primary-foreground shadow-float">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] text-white/70">Good morning</p>
            <h1 className="mt-1 font-display text-[28px] font-semibold leading-none">{department.hod.firstName}</h1>
            <p className="mt-2 text-[13px] font-medium text-gold">{department.name}</p>
            <p className="mt-1 text-[13px] text-white/75">
              {stats.unassigned} unassigned · {stats.escalated} escalated · {stats.overdue} overdue
            </p>
          </div>
          <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-black">
            {department.code}
          </span>
        </div>
      </section>

      {department.responsibilities && department.responsibilities.length > 0 && (
        <section className="mobile-card p-4">
          <h2 className="text-[13px] font-semibold text-foreground">Team responsibilities</h2>
          <ul className="mt-3 space-y-3">
            {department.responsibilities.map((item) => (
              <li key={item.title} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <div>
                  <p className="text-[13px] font-semibold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Quick Actions */}
      <section>
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => {
              if (firstUnassigned) setAssignTarget(firstUnassigned);
              else navigateToFilteredQueries("Unassigned");
            }}
            className="mobile-card flex flex-col items-center gap-1.5 p-2.5 text-center hover:border-teal transition-colors"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-soft text-teal">
              <UserCheck className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold leading-tight text-foreground">Assign Query</span>
          </button>
          <button
            type="button"
            onClick={onQuickCreateTask}
            className="mobile-card flex flex-col items-center gap-1.5 p-2.5 text-center hover:border-teal transition-colors"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-info-soft text-info">
              <PlusCircle className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold leading-tight text-foreground">Create Task</span>
          </button>
          <button
            type="button"
            onClick={onQuickBroadcast}
            className="mobile-card flex flex-col items-center gap-1.5 p-2.5 text-center hover:border-teal transition-colors"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-warning-soft text-warning">
              <Megaphone className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold leading-tight text-foreground">Broadcast</span>
          </button>
          <button
            type="button"
            onClick={() => navigateToFilteredQueries("Escalated")}
            className="mobile-card flex flex-col items-center gap-1.5 p-2.5 text-center hover:border-teal transition-colors"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-destructive-soft text-destructive">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-semibold leading-tight text-foreground">Escalations</span>
          </button>
        </div>
      </section>

      {/* Department Overview KPI Grid */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground">Department Overview</h2>
          <button
            type="button"
            onClick={() => navigateToFilteredQueries("All")}
            className="flex items-center gap-0.5 text-xs font-semibold text-teal"
          >
            All Queries <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {statCards.map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={() => navigateToFilteredQueries(card.filter)}
              className="mobile-card flex flex-col items-start justify-between p-3 text-left transition-transform active:scale-[0.98]"
            >
              <span className={`rounded-lg px-2 py-0.5 text-lg font-bold ${card.tone}`}>{card.value}</span>
              <span className="mt-2 text-[11px] font-semibold text-muted-foreground">{card.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Requires Your Attention */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            Requires Your Attention
          </h2>
          <span className="rounded-full bg-destructive-soft px-2 py-0.5 text-[11px] font-bold text-destructive">
            {attentionItems.length}
          </span>
        </div>
        {attentionItems.length === 0 ? (
          <div className="mobile-card flex items-center gap-3 p-4 text-xs text-muted-foreground">
            <CheckCircle2 className="h-5 w-5 text-success" />
            No urgent escalations or overdue queries right now.
          </div>
        ) : (
          <div className="space-y-2.5">
            {attentionItems.map((q) => {
              const emp = employees.find((e) => e.id === q.assignedEmployeeId);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setActiveTab("queries");
                    openQuery(q.id);
                  }}
                  className="mobile-card block w-full border-l-4 border-l-destructive p-3.5 text-left transition-colors hover:bg-muted/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-muted-foreground">{q.id}</span>
                    <PriorityBadge priority={q.priority} />
                  </div>
                  <p className="mt-1 text-sm font-semibold text-foreground">{q.subject}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                    {q.escalationReason ?? `${q.clientName} • ${q.project}`}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-foreground">
                      {emp ? emp.name : "Unassigned"}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-destructive">
                      <Clock className="h-3 w-3" />
                      Due {formatShortDate(q.dueDate)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Team Workload Overview */}
      <section className="mobile-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <Users className="h-4 w-4 text-teal" />
            Team Overview
          </h2>
          <button
            type="button"
            onClick={() => setActiveTab("team")}
            className="flex items-center gap-0.5 text-xs font-semibold text-teal"
          >
            View Team <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          <div className="rounded-xl bg-muted/60 p-2">
            <p className="text-sm font-bold text-foreground">{employees.length}</p>
            <p className="text-[10px] text-muted-foreground">Total</p>
          </div>
          <div className="rounded-xl bg-success-soft/70 p-2">
            <p className="text-sm font-bold text-success">{availableCount}</p>
            <p className="text-[10px] text-muted-foreground">Available</p>
          </div>
          <div className="rounded-xl bg-info-soft/70 p-2">
            <p className="text-sm font-bold text-info">{pendingEmpCount}</p>
            <p className="text-[10px] text-muted-foreground">Active</p>
          </div>
          <div className="rounded-xl bg-destructive-soft/70 p-2">
            <p className="text-sm font-bold text-destructive">{overdueEmpCount}</p>
            <p className="text-[10px] text-muted-foreground">Overdue</p>
          </div>
        </div>

        <div className="mt-3.5 space-y-2.5">
          {workloads.slice(0, 4).map((w) => (
            <button
              key={w.employee.id}
              type="button"
              onClick={() => {
                setActiveTab("team");
                openEmployee(w.employee.id);
              }}
              className="block w-full text-left"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">{w.employee.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-muted-foreground">
                    {w.assignedQueries}Q • {w.activeTasks}T
                  </span>
                  <WorkloadBadge level={w.level} />
                </div>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${
                    w.level === "Overloaded"
                      ? "bg-destructive"
                      : w.level === "High"
                        ? "bg-warning"
                        : "bg-teal"
                  }`}
                  style={{ width: `${w.loadPercent}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Department Activity */}
      <section className="mobile-card p-4">
        <h2 className="mb-3 text-sm font-bold text-foreground">Recent Department Activity</h2>
        <div className="space-y-3">
          {events.slice(0, 4).map((ev) => (
            <div key={ev.id} className="flex items-start gap-2.5">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-teal" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground">{ev.title}</p>
                <p className="text-[11px] text-muted-foreground">{ev.subtitle}</p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{ev.timestamp}</p>
              </div>
              {ev.targetId && ev.type !== "task" && (
                <button
                  type="button"
                  aria-label="Open item"
                  onClick={() => {
                    setActiveTab("queries");
                    openQuery(ev.targetId ?? null);
                  }}
                  className="text-teal hover:text-primary"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <AssignQuerySheet query={assignTarget} open={Boolean(assignTarget)} onOpenChange={(v) => !v && setAssignTarget(null)} />
    </div>
  );
}