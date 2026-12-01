import { useMemo, useState } from "react";
import { ArrowLeft, Mail, MessageSquare, Phone, PlusCircle, Search, ShieldCheck, UserPlus } from "lucide-react";
import { useHod } from "@/context/HodContext";
import { computeEmployeeWorkload, formatShortDate } from "@/lib/hod-metrics";
import { PriorityBadge, QueryStatusBadge, TaskStatusBadge, WorkloadBadge } from "@/components/hod/StatusBadges";
import { AssignQuerySheet } from "@/components/hod/QueryActionSheets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { QueryItem, WorkloadLevel } from "@/types/hod";

const WORKLOAD_FILTERS: ("All" | WorkloadLevel)[] = ["All", "Overloaded", "High", "Balanced", "Low"];

export function TeamTab({ onCreateTaskForEmployee }: { onCreateTaskForEmployee: (employeeId: string) => void }) {
  const {
    department,
    employees,
    queries,
    tasks,
    selectedEmployeeId,
    openEmployee,
    openQuery,
    setActiveTab,
    openMoreView,
    startEmployeeConversation,
  } = useHod();
  const [search, setSearch] = useState("");
  const [wlFilter, setWlFilter] = useState<"All" | WorkloadLevel>("All");
  const [reassignTarget, setReassignTarget] = useState<QueryItem | null>(null);

  const workloads = useMemo(
    () => employees.map((emp) => computeEmployeeWorkload(emp, queries, tasks)),
    [employees, queries, tasks],
  );

  const selectedSummary = workloads.find((w) => w.employee.id === selectedEmployeeId);

  if (selectedSummary) {
    const emp = selectedSummary.employee;
    const empQueries = queries.filter((q) => q.assignedEmployeeId === emp.id);
    const empTasks = tasks.filter((t) => t.assignedEmployeeId === emp.id);

    return (
      <div className="space-y-4 px-5 py-4">
        <button
          type="button"
          onClick={() => openEmployee(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-teal"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {department.shortName} Team
        </button>

        <section className="mobile-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground">
                {emp.initials}
              </div>
              <div>
                <h1 className="text-base font-bold text-foreground">{emp.name}</h1>
                <p className="text-xs text-muted-foreground">{emp.designation}</p>
                <p className="text-[11px] font-semibold text-teal">{emp.employeeId}</p>
              </div>
            </div>
            <WorkloadBadge level={selectedSummary.level} />
          </div>

          <div className="mt-3 space-y-1 border-t border-border/70 pt-3 text-xs text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-teal" /> {emp.email}
            </p>
            <p className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-teal" /> {emp.phone}
            </p>
          </div>

          <div className="mt-3.5 grid grid-cols-4 gap-2 text-center">
            <div className="rounded-xl bg-muted/60 p-2">
              <p className="text-sm font-bold text-foreground">{selectedSummary.assignedQueries}</p>
              <p className="text-[10px] text-muted-foreground">Active Q</p>
            </div>
            <div className="rounded-xl bg-success-soft/70 p-2">
              <p className="text-sm font-bold text-success">{emp.resolvedCount}</p>
              <p className="text-[10px] text-muted-foreground">Resolved</p>
            </div>
            <div className="rounded-xl bg-destructive-soft/70 p-2">
              <p className="text-sm font-bold text-destructive">
                {selectedSummary.overdueQueries + selectedSummary.overdueTasks}
              </p>
              <p className="text-[10px] text-muted-foreground">Overdue</p>
            </div>
            <div className="rounded-xl bg-teal-soft/70 p-2">
              <p className="text-sm font-bold text-teal">{emp.performanceScore}%</p>
              <p className="text-[10px] text-muted-foreground">Score</p>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <Button
              size="sm"
              onClick={() => onCreateTaskForEmployee(emp.id)}
              className="h-9 rounded-xl bg-primary text-xs text-primary-foreground"
            >
              <PlusCircle className="mr-1.5 h-3.5 w-3.5" /> Assign Task
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                startEmployeeConversation(emp);
                openMoreView("communication");
              }}
              className="h-9 rounded-xl text-xs"
            >
              <MessageSquare className="mr-1.5 h-3.5 w-3.5 text-teal" /> Message
            </Button>
          </div>
        </section>

        {/* Assigned Queries */}
        <section>
          <h2 className="mb-2 text-xs font-bold text-muted-foreground uppercase tracking-wide">
            Assigned Queries ({empQueries.length})
          </h2>
          {empQueries.length === 0 ? (
            <div className="mobile-card p-4 text-xs text-muted-foreground">No queries currently assigned.</div>
          ) : (
            <div className="space-y-2.5">
              {empQueries.map((q) => (
                <div key={q.id} className="mobile-card p-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("queries");
                      openQuery(q.id);
                    }}
                    className="block w-full text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-muted-foreground">{q.id}</span>
                      <div className="flex gap-1">
                        <PriorityBadge priority={q.priority} />
                        <QueryStatusBadge status={q.status} />
                      </div>
                    </div>
                    <p className="mt-1 text-xs font-bold text-foreground">{q.subject}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {q.clientName} • Due {formatShortDate(q.dueDate)}
                    </p>
                  </button>
                  {q.status !== "Resolved" && (
                    <div className="mt-2.5 flex justify-end border-t border-border/70 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setReassignTarget(q)}
                        className="h-7 rounded-lg px-2.5 text-[11px]"
                      >
                        <UserPlus className="mr-1 h-3 w-3 text-teal" /> Reassign
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Assigned Tasks */}
        <section>
          <h2 className="mb-2 text-xs font-bold text-muted-foreground uppercase tracking-wide">
            Department Tasks ({empTasks.length})
          </h2>
          {empTasks.length === 0 ? (
            <div className="mobile-card p-4 text-xs text-muted-foreground">No tasks currently assigned.</div>
          ) : (
            <div className="space-y-2">
              {empTasks.map((t) => (
                <div key={t.id} className="mobile-card p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-muted-foreground">{t.id}</span>
                    <TaskStatusBadge status={t.status} />
                  </div>
                  <p className="mt-1 text-xs font-semibold text-foreground">{t.title}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-teal" style={{ width: `${t.progress}%` }} />
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground">{t.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <AssignQuerySheet
          query={reassignTarget}
          open={Boolean(reassignTarget)}
          onOpenChange={(v) => !v && setReassignTarget(null)}
        />
      </div>
    );
  }

  const filtered = workloads.filter((w) => {
    if (wlFilter !== "All" && w.level !== wlFilter) return false;
    const term = search.trim().toLowerCase();
    if (term) {
      const hay = `${w.employee.name} ${w.employee.employeeId} ${w.employee.designation}`.toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  const withPending = workloads.filter((w) => w.assignedQueries > 0).length;
  const withOverdue = workloads.filter((w) => w.overdueQueries > 0 || w.overdueTasks > 0).length;

  return (
    <div className="space-y-4 px-5 py-4">
      {/* Team Overview Summary */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="mobile-card p-2.5">
          <p className="text-base font-bold text-foreground">{employees.length}</p>
          <p className="text-[10px] font-medium text-muted-foreground">Staff</p>
        </div>
        <div className="mobile-card p-2.5">
          <p className="text-base font-bold text-success">{employees.filter((e) => e.active).length}</p>
          <p className="text-[10px] font-medium text-muted-foreground">Active</p>
        </div>
        <div className="mobile-card p-2.5">
          <p className="text-base font-bold text-info">{withPending}</p>
          <p className="text-[10px] font-medium text-muted-foreground">Pending</p>
        </div>
        <div className="mobile-card p-2.5">
          <p className="text-base font-bold text-destructive">{withOverdue}</p>
          <p className="text-[10px] font-medium text-muted-foreground">Overdue</p>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-teal-soft/60 px-3 py-2 text-[11px] text-foreground">
        <ShieldCheck className="h-4 w-4 shrink-0 text-teal" />
        <span>Showing {department.shortName} staff only. Account creation &amp; global roles belong to Super Admin.</span>
      </div>

      {/* Search & Workload Filter */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search employee name, ID, role..."
          className="h-10 rounded-xl bg-card pl-9 text-xs"
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {WORKLOAD_FILTERS.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setWlFilter(level)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              wlFilter === level
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground"
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* Employee Roster */}
      <div className="space-y-3">
        {filtered.map((w) => (
          <button
            key={w.employee.id}
            type="button"
            onClick={() => openEmployee(w.employee.id)}
            className="mobile-card block w-full p-3.5 text-left transition-colors hover:border-teal"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">
                  {w.employee.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">{w.employee.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {w.employee.designation} • {w.employee.employeeId}
                  </p>
                </div>
              </div>
              <WorkloadBadge level={w.level} />
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-2 text-center text-[11px]">
              <div>
                <span className="font-bold text-foreground">{w.assignedQueries}</span>{" "}
                <span className="text-muted-foreground">Queries</span>
              </div>
              <div>
                <span className="font-bold text-foreground">{w.activeTasks}</span>{" "}
                <span className="text-muted-foreground">Tasks</span>
              </div>
              <div>
                <span className={`font-bold ${w.overdueQueries + w.overdueTasks > 0 ? "text-destructive" : "text-success"}`}>
                  {w.overdueQueries + w.overdueTasks}
                </span>{" "}
                <span className="text-muted-foreground">Overdue</span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${
                    w.level === "Overloaded" ? "bg-destructive" : w.level === "High" ? "bg-warning" : "bg-teal"
                  }`}
                  style={{ width: `${w.loadPercent}%` }}
                />
              </div>
              <span className="text-[10px] font-semibold text-muted-foreground">{w.loadPercent}% load</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}