import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Calendar, CheckCircle2, Paperclip, Plus, User } from "lucide-react";
import { useHod } from "@/context/HodContext";
import { formatShortDate, getDepartmentTaskStats, isTaskOverdue } from "@/lib/hod-metrics";
import { PriorityBadge, TaskStatusBadge } from "@/components/hod/StatusBadges";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { DepartmentId, PriorityLevel, TaskFilterTab, TaskStatus } from "@/types/hod";

const TASK_TABS: TaskFilterTab[] = ["All", "Pending", "In Progress", "Completed", "Overdue"];
const DEFAULT_CATEGORIES = ["Reconciliation", "Audit & Waiver", "Compliance", "Reporting", "Supervision", "Documentation"];
const CATEGORIES_BY_DEPARTMENT: Partial<Record<DepartmentId, string[]>> = {
  legal: ["Contract Finalization", "Client Information Update", "Payment Contract Review"],
};
const PRIORITIES: PriorityLevel[] = ["Low", "Normal", "High", "Urgent"];

export function CreateTaskSheet({
  open,
  onOpenChange,
  defaultEmployeeId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultEmployeeId?: string;
}) {
  const { department, employees, queries, createTask } = useHod();
  const categories = CATEGORIES_BY_DEPARTMENT[department.id] ?? DEFAULT_CATEGORIES;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(categories[0] ?? "Reconciliation");
  const [assignee, setAssignee] = useState(defaultEmployeeId ?? employees[0]?.id ?? "");
  const [priority, setPriority] = useState<PriorityLevel>("Normal");
  const [startDate, setStartDate] = useState("2026-11-25");
  const [dueDate, setDueDate] = useState("2026-11-28");
  const [relatedQueryId, setRelatedQueryId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [attachment, setAttachment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setAssignee(defaultEmployeeId || employees[0]?.id || "");
      setCategory(categories[0] ?? "Reconciliation");
      setError("");
    }
  }, [open, defaultEmployeeId, employees, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !assignee) {
      setError("Task title and department employee are required.");
      return;
    }
    if (dueDate < startDate) {
      setError("Due date cannot be earlier than start date.");
      return;
    }
    createTask({
      title,
      description: description || title,
      category,
      assignedEmployeeId: assignee,
      priority,
      startDate,
      dueDate,
      ...(relatedQueryId ? { relatedQueryId } : {}),
      instructions,
      ...(attachment ? { attachmentName: attachment } : {}),
    });
    setTitle("");
    setDescription("");
    setRelatedQueryId("");
    setInstructions("");
    setAttachment("");
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-[430px] overflow-y-auto rounded-t-3xl px-5 pb-8">
        <SheetHeader className="text-left">
          <SheetTitle>Create Department Task</SheetTitle>
          <SheetDescription>Assign an operational task to a {department.shortName} employee.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Task Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Verify Q4 bank settlement slips"
              className="h-10 rounded-xl text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Description</Label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline scope and expected output..."
              className="rounded-xl text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Assign To ({department.shortName})</Label>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-card px-2.5 text-xs font-medium"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Category</Label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-card px-2.5 text-xs font-medium"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Priority</Label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                className="h-10 w-full rounded-xl border border-input bg-card px-2 text-xs font-medium"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Start</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-10 rounded-xl px-2 text-[11px]" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Due Date</Label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-10 rounded-xl px-2 text-[11px]" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">Related Query (Optional)</Label>
            <select
              value={relatedQueryId}
              onChange={(e) => setRelatedQueryId(e.target.value)}
              className="h-10 w-full rounded-xl border border-input bg-card px-2.5 text-xs font-medium"
            >
              <option value="">None</option>
              {queries.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.id} — {q.subject}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-semibold">HOD Instructions</Label>
            <Textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Optional compliance or handover guidelines..."
              className="rounded-xl text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => setAttachment(attachment ? "" : "HOD_Task_Brief.pdf")}
            className="flex w-full items-center justify-between rounded-xl border border-dashed border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground"
          >
            <span className="flex items-center gap-1.5">
              <Paperclip className="h-3.5 w-3.5 text-teal" />
              {attachment || "Attach reference file (optional)"}
            </span>
            <span className="font-semibold text-teal">{attachment ? "Remove" : "Attach"}</span>
          </button>
          {error && <p className="text-xs font-medium text-destructive">{error}</p>}
          <Button type="submit" className="h-11 w-full rounded-xl bg-primary text-primary-foreground">
            Create &amp; Assign Task
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export function TasksTab({ onOpenCreateTask }: { onOpenCreateTask: () => void }) {
  const { tasks, employees, taskFilter, setTaskFilter, selectedTaskId, openTask, updateTask } = useHod();
  const [remark, setRemark] = useState("");
  const stats = getDepartmentTaskStats(tasks);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (taskFilter === "All") return true;
      if (taskFilter === "Overdue") return isTaskOverdue(t);
      return t.status === taskFilter;
    });
  }, [tasks, taskFilter]);

  if (selectedTask) {
    const emp = employees.find((e) => e.id === selectedTask.assignedEmployeeId);
    const overdue = isTaskOverdue(selectedTask);

    const toggleChecklist = (itemId: string) => {
      const next = selectedTask.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c));
      const doneCount = next.filter((c) => c.done).length;
      const pct = next.length > 0 ? Math.round((doneCount / next.length) * 100) : selectedTask.progress;
      updateTask(selectedTask.id, { checklist: next, progress: pct });
    };

    return (
      <div className="space-y-4 px-5 py-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => openTask(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-teal"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Tasks
          </button>
          <span className="text-xs font-bold text-muted-foreground">{selectedTask.id}</span>
        </div>

        <section className="mobile-card p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <PriorityBadge priority={selectedTask.priority} />
            <TaskStatusBadge status={selectedTask.status} />
            {overdue && (
              <span className="rounded-full bg-destructive-soft px-2 py-0.5 text-[11px] font-semibold text-destructive">
                Overdue
              </span>
            )}
          </div>
          <h1 className="mt-2 text-base font-bold text-foreground">{selectedTask.title}</h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{selectedTask.description}</p>
          {selectedTask.instructions && (
            <div className="mt-3 rounded-xl bg-teal-soft/50 p-3 text-xs text-foreground">
              <span className="font-bold text-teal">HOD Instructions: </span>
              {selectedTask.instructions}
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border/70 pt-3 text-xs">
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Assignee</Label>
              <select
                value={selectedTask.assignedEmployeeId}
                onChange={(e) => updateTask(selectedTask.id, { assignedEmployeeId: e.target.value }, "Reassigned task")}
                className="mt-1 h-8 w-full rounded-lg border border-input bg-card px-2 text-xs font-semibold"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-[10px] font-semibold text-muted-foreground uppercase">Status</Label>
              <select
                value={selectedTask.status}
                onChange={(e) => updateTask(selectedTask.id, { status: e.target.value as TaskStatus })}
                className="mt-1 h-8 w-full rounded-lg border border-input bg-card px-2 text-xs font-semibold"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Due Date</p>
              <p className={`mt-0.5 font-semibold ${overdue ? "text-destructive" : "text-foreground"}`}>
                {formatShortDate(selectedTask.dueDate)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase">Assigned To</p>
              <p className="mt-0.5 font-semibold text-foreground">{emp?.name ?? "Department Staff"}</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Completion Progress</span>
              <span className="text-teal">{selectedTask.progress}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-teal transition-all" style={{ width: `${selectedTask.progress}%` }} />
            </div>
          </div>

          {selectedTask.status !== "Completed" && (
            <Button
              size="sm"
              onClick={() => updateTask(selectedTask.id, { status: "Completed", progress: 100 }, "Approved and completed by HOD")}
              className="mt-4 h-10 w-full rounded-xl bg-success text-xs font-semibold text-primary-foreground hover:bg-success/90"
            >
              <CheckCircle2 className="mr-1.5 h-4 w-4" /> Approve &amp; Mark Completed
            </Button>
          )}
        </section>

        {/* Checklist */}
        <section className="mobile-card p-4">
          <h2 className="mb-2.5 text-xs font-bold text-muted-foreground uppercase tracking-wide">Task Checklist</h2>
          <div className="space-y-2.5">
            {selectedTask.checklist.map((item) => (
              <label key={item.id} className="flex cursor-pointer items-center gap-2.5 text-xs">
                <Checkbox checked={item.done} onCheckedChange={() => toggleChecklist(item.id)} />
                <span className={item.done ? "text-muted-foreground line-through" : "font-medium text-foreground"}>
                  {item.label}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Remarks */}
        <section className="mobile-card p-4">
          <h2 className="mb-2.5 text-xs font-bold text-muted-foreground uppercase tracking-wide">Remarks &amp; Activity</h2>
          <div className="space-y-2">
            {selectedTask.remarks.map((r) => (
              <div key={r.id} className="rounded-xl bg-muted/50 p-2.5 text-xs">
                <p className="font-semibold text-foreground">{r.author}</p>
                <p className="mt-0.5 text-muted-foreground">{r.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <Input
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Add HOD supervision remark..."
              className="h-9 rounded-xl text-xs"
            />
            <Button
              size="sm"
              onClick={() => {
                if (!remark.trim()) return;
                updateTask(selectedTask.id, {}, remark);
                setRemark("");
              }}
              className="h-9 rounded-xl bg-primary px-3 text-xs text-primary-foreground"
            >
              Add
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-5 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Department Tasks</h1>
          <p className="text-xs text-muted-foreground">Operational actions assigned to your staff</p>
        </div>
        <Button onClick={onOpenCreateTask} size="sm" className="h-9 rounded-xl bg-teal px-3 text-xs font-semibold text-teal-foreground hover:bg-teal/90">
          <Plus className="mr-1 h-4 w-4" /> New Task
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="mobile-card p-2">
          <p className="text-sm font-bold text-foreground">{stats.total}</p>
          <p className="text-[10px] text-muted-foreground">Total</p>
        </div>
        <div className="mobile-card p-2">
          <p className="text-sm font-bold text-warning">{stats.pending}</p>
          <p className="text-[10px] text-muted-foreground">Pending</p>
        </div>
        <div className="mobile-card p-2">
          <p className="text-sm font-bold text-info">{stats.inProgress}</p>
          <p className="text-[10px] text-muted-foreground">Active</p>
        </div>
        <div className="mobile-card p-2">
          <p className="text-sm font-bold text-success">{stats.completed}</p>
          <p className="text-[10px] text-muted-foreground">Done</p>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {TASK_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setTaskFilter(tab)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              taskFilter === tab
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mobile-card py-10 text-center text-xs text-muted-foreground">No tasks in this category.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => {
            const emp = employees.find((e) => e.id === t.assignedEmployeeId);
            const overdue = isTaskOverdue(t);
            return (
              <div key={t.id} className="mobile-card p-3.5">
                <button type="button" onClick={() => openTask(t.id)} className="block w-full text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-muted-foreground">
                      {t.id} {t.relatedQueryId ? `• ${t.relatedQueryId}` : ""}
                    </span>
                    <div className="flex gap-1">
                      <PriorityBadge priority={t.priority} />
                      <TaskStatusBadge status={t.status} />
                    </div>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-foreground">{t.title}</h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{t.description}</p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-teal" style={{ width: `${t.progress}%` }} />
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground">{t.progress}%</span>
                  </div>
                </button>
                <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2 text-[11px]">
                  <span className="flex items-center gap-1 font-semibold text-foreground">
                    <User className="h-3 w-3 text-teal" />
                    {emp?.name ?? "Staff"}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1 ${overdue ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
                      <Calendar className="h-3 w-3" />
                      {formatShortDate(t.dueDate)}
                    </span>
                    {t.status !== "Completed" && (
                      <button
                        type="button"
                        onClick={() => updateTask(t.id, { status: "Completed", progress: 100 })}
                        className="rounded-lg bg-success-soft px-2 py-0.5 text-[10px] font-bold text-success"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}