import { useMemo, useState } from "react";
import { Calendar, Filter, Search, UserPlus, Users, X } from "lucide-react";
import { useHod } from "@/context/HodContext";
import { formatShortDate, isQueryOverdue } from "@/lib/hod-metrics";
import { PriorityBadge, QueryStatusBadge } from "@/components/hod/StatusBadges";
import { AssignQuerySheet } from "@/components/hod/QueryActionSheets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { PriorityLevel, QueryFilterTab, QueryItem } from "@/types/hod";

const QUERY_TABS: QueryFilterTab[] = [
  "All",
  "Unassigned",
  "Assigned",
  "In Progress",
  "Waiting for Information",
  "Under Review",
  "Escalated",
  "Overdue",
  "Resolved",
];

const PRIORITIES: ("All" | PriorityLevel)[] = ["All", "Urgent", "High", "Normal", "Low"];

export function QueriesTab() {
  const { queries, employees, queryFilter, setQueryFilter, openQuery } = useHod();
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<"All" | PriorityLevel>("All");
  const [employeeFilter, setEmployeeFilter] = useState<string>("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [assignTarget, setAssignTarget] = useState<QueryItem | null>(null);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return queries.filter((q) => {
      if (queryFilter === "Unassigned" && (q.assignedEmployeeId !== null || q.status === "Resolved")) return false;
      if (queryFilter === "Overdue" && !isQueryOverdue(q)) return false;
      if (
        queryFilter !== "All" &&
        queryFilter !== "Unassigned" &&
        queryFilter !== "Overdue" &&
        q.status !== queryFilter
      ) {
        return false;
      }
      if (priorityFilter !== "All" && q.priority !== priorityFilter) return false;
      if (employeeFilter !== "All" && q.assignedEmployeeId !== employeeFilter) return false;
      if (term) {
        const empName = employees.find((e) => e.id === q.assignedEmployeeId)?.name.toLowerCase() ?? "unassigned";
        const hay = `${q.id} ${q.subject} ${q.clientName} ${q.clientRef} ${q.project} ${empName}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [queries, employees, queryFilter, priorityFilter, employeeFilter, search]);

  const activeFilterCount = (priorityFilter !== "All" ? 1 : 0) + (employeeFilter !== "All" ? 1 : 0);

  return (
    <div className="space-y-3.5 px-5 py-4">
      {/* Search & Filter Row */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, client, employee..."
            className="h-10 rounded-xl bg-card pl-9 pr-8 text-xs"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setFilterOpen(true)}
          className="relative h-10 rounded-xl bg-card px-3 text-xs font-semibold"
        >
          <Filter className="mr-1.5 h-3.5 w-3.5 text-teal" />
          Filter
          {activeFilterCount > 0 && (
            <span className="ml-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-teal text-[10px] text-teal-foreground">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {/* Scrollable Status Chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {QUERY_TABS.map((tab) => {
          const active = queryFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setQueryFilter(tab)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Showing {filtered.length} {filtered.length === 1 ? "query" : "queries"}</span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => {
              setPriorityFilter("All");
              setEmployeeFilter("All");
            }}
            className="font-semibold text-teal"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Query Cards */}
      {filtered.length === 0 ? (
        <div className="mobile-card py-10 text-center">
          <p className="text-sm font-semibold text-foreground">No matching queries</p>
          <p className="mt-1 text-xs text-muted-foreground">Try switching tabs or clearing your search filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const emp = employees.find((e) => e.id === q.assignedEmployeeId);
            const overdue = isQueryOverdue(q);
            return (
              <div key={q.id} className="mobile-card p-3.5">
                <button type="button" onClick={() => openQuery(q.id)} className="block w-full text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold tracking-wide text-muted-foreground">{q.id}</span>
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={q.priority} />
                      <QueryStatusBadge status={q.status} />
                    </div>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-foreground">{q.subject}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {q.clientName} ({q.clientRef}) • {q.project}
                  </p>
                </button>

                <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5 text-[11px]">
                  <div className="space-y-0.5">
                    <p className="flex items-center gap-1 font-semibold text-foreground">
                      <Users className="h-3 w-3 text-teal" />
                      {emp ? emp.name : <span className="text-warning">Unassigned</span>}
                    </p>
                    <p className={`flex items-center gap-1 ${overdue ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
                      <Calendar className="h-3 w-3" />
                      Due {formatShortDate(q.dueDate)} • {overdue ? "Overdue" : q.slaLabel}
                    </p>
                  </div>
                  {q.status !== "Resolved" && (
                    <Button
                      type="button"
                      size="sm"
                      variant={emp ? "outline" : "default"}
                      onClick={() => setAssignTarget(q)}
                      className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold ${
                        emp ? "" : "bg-teal text-teal-foreground hover:bg-teal/90"
                      }`}
                    >
                      <UserPlus className="mr-1 h-3 w-3" />
                      {emp ? "Reassign" : "Assign"}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter Sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-[430px] rounded-t-3xl px-5 pb-8">
          <SheetHeader className="text-left">
            <SheetTitle>Filter Queries</SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold text-foreground">Priority</p>
              <div className="flex flex-wrap gap-1.5">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriorityFilter(p)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      priorityFilter === p ? "border-teal bg-teal text-teal-foreground" : "border-border bg-card text-foreground"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold text-foreground">Assigned Employee</p>
              <select
                value={employeeFilter}
                onChange={(e) => setEmployeeFilter(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-card px-3 text-xs font-medium"
              >
                <option value="All">All Department Employees</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.designation})
                  </option>
                ))}
              </select>
            </div>
            <Button onClick={() => setFilterOpen(false)} className="h-11 w-full rounded-xl bg-primary text-primary-foreground">
              Apply Filters
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <AssignQuerySheet query={assignTarget} open={Boolean(assignTarget)} onOpenChange={(v) => !v && setAssignTarget(null)} />
    </div>
  );
}