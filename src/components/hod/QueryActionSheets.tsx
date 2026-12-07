import { useEffect, useState } from "react";
import { ArrowRightLeft, CalendarClock, Paperclip, UserCheck } from "lucide-react";
import { DEPARTMENT_LIST, DEPARTMENTS } from "@/data/departments";
import { useHod } from "@/context/HodContext";
import { computeEmployeeWorkload } from "@/lib/hod-metrics";
import { WorkloadBadge } from "@/components/hod/StatusBadges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import type { DepartmentId, PriorityLevel, QueryItem } from "@/types/hod";

const PRIORITIES: PriorityLevel[] = ["Low", "Normal", "High", "Urgent"];
const REASSIGN_REASONS = [
  "Workload Rebalancing",
  "Specialized Expertise Required",
  "Escalation Resolution",
  "Employee Availability",
];
const TRANSFER_REASONS = [
  "Outside Departmental Jurisdiction",
  "Requires Records / Title Verification",
  "Requires Recovery Settlement Plan",
  "Requires Sales Contract Amendment",
  "Requires Legal Contract Review",
  "Requires Customer Care Follow-up",
];

export function AssignQuerySheet({
  query,
  open,
  onOpenChange,
}: {
  query: QueryItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { employees, queries, tasks, department, assignQuery, reassignQuery } = useHod();
  const isReassign = Boolean(query?.assignedEmployeeId);
  const [selectedEmpId, setSelectedEmpId] = useState("");
  const [priority, setPriority] = useState<PriorityLevel>("Normal");
  const [dueDate, setDueDate] = useState("2026-11-27");
  const [reason, setReason] = useState(REASSIGN_REASONS[0] ?? "Workload Rebalancing");
  const [remarks, setRemarks] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query) return;
    setSelectedEmpId(query.assignedEmployeeId ?? employees[0]?.id ?? "");
    setPriority(query.priority);
    setDueDate(query.dueDate);
    setRemarks("");
    setError("");
  }, [query, employees]);

  if (!query) return null;

  const currentEmp = employees.find((e) => e.id === query.assignedEmployeeId);

  const handleConfirm = () => {
    if (!selectedEmpId) {
      setError("Please select a department employee.");
      return;
    }
    if (isReassign && selectedEmpId === query.assignedEmployeeId) {
      setError("Please pick a different employee to reassign this query.");
      return;
    }
    if (isReassign) {
      reassignQuery(query.id, selectedEmpId, reason, remarks);
    } else {
      assignQuery(query.id, selectedEmpId, remarks, priority, dueDate);
    }
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[88dvh] max-w-[430px] overflow-y-auto rounded-t-3xl px-5 pb-8">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-teal" />
            {isReassign ? "Reassign Query" : "Assign Query"}
          </SheetTitle>
          <SheetDescription>
            {query.id} • {query.subject} ({department.shortName})
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-4">
          <div className="rounded-xl bg-muted/70 p-3 text-xs">
            <p className="font-semibold text-foreground">{query.clientName}</p>
            <p className="text-muted-foreground">
              {query.project} • {query.accountRef}
            </p>
            {currentEmp && (
              <p className="mt-1 text-primary">
                Currently assigned to: <strong>{currentEmp.name}</strong>
              </p>
            )}
          </div>

          <div>
            <Label className="mb-2 block text-xs font-semibold">
              Select {department.shortName} Employee ({employees.length})
            </Label>
            <div className="space-y-2">
              {employees.map((emp) => {
                const wl = computeEmployeeWorkload(emp, queries, tasks);
                const selected = selectedEmpId === emp.id;
                const disabled = isReassign && emp.id === query.assignedEmployeeId;
                return (
                  <button
                    key={emp.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedEmpId(emp.id);
                      setError("");
                    }}
                    className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? "border-teal bg-teal-soft/60"
                        : disabled
                          ? "border-border bg-muted/40 opacity-50"
                          : "border-border bg-card hover:bg-muted/40"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-foreground">{emp.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {emp.designation} • {wl.assignedQueries} queries, {wl.activeTasks} tasks
                      </p>
                    </div>
                    <WorkloadBadge level={wl.level} />
                  </button>
                );
              })}
            </div>
          </div>

          {isReassign ? (
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Reassignment Reason</Label>
              <div className="flex flex-wrap gap-1.5">
                {REASSIGN_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReason(r)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      reason === r ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Priority</Label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  className="h-10 w-full rounded-xl border border-input bg-card px-3 text-xs font-medium"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Deadline</Label>
                <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-10 rounded-xl text-xs" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">HOD Remarks / Instructions</Label>
            <Textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add private instructions for the assigned employee..."
              className="rounded-xl text-xs"
            />
          </div>

          {error && <p className="text-xs font-medium text-destructive">{error}</p>}

          <Button onClick={handleConfirm} className="h-11 w-full rounded-xl bg-primary text-primary-foreground">
            {isReassign ? "Confirm Reassignment" : "Confirm Assignment"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function PriorityDeadlineSheet({
  query,
  open,
  onOpenChange,
}: {
  query: QueryItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { updateQueryPriorityAndDeadline } = useHod();
  const [priority, setPriority] = useState<PriorityLevel>(query.priority);
  const [dueDate, setDueDate] = useState(query.dueDate);
  const [remark, setRemark] = useState("");

  useEffect(() => {
    setPriority(query.priority);
    setDueDate(query.dueDate);
    setRemark("");
  }, [query, open]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-[430px] rounded-t-3xl px-5 pb-8">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-teal" />
            Update Priority &amp; Deadline
          </SheetTitle>
          <SheetDescription>{query.id} • {query.subject}</SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Priority Level</Label>
            <div className="grid grid-cols-4 gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    priority === p ? "border-teal bg-teal text-teal-foreground" : "border-border bg-card text-foreground"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Target Due Date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="h-10 rounded-xl text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Management Remark</Label>
            <Textarea
              rows={2}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Reason for priority or SLA change..."
              className="rounded-xl text-xs"
            />
          </div>
          <Button
            onClick={() => {
              updateQueryPriorityAndDeadline(query.id, priority, dueDate, remark);
              onOpenChange(false);
            }}
            className="h-11 w-full rounded-xl bg-primary text-primary-foreground"
          >
            Save Changes
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function TransferQuerySheet({
  query,
  open,
  onOpenChange,
}: {
  query: QueryItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { departmentId, department, transferQuery } = useHod();
  const targetOptions = DEPARTMENT_LIST.filter((d) => d.id !== departmentId);
  const [targetDept, setTargetDept] = useState<DepartmentId>(targetOptions[0]?.id ?? "records");
  const [reason, setReason] = useState(TRANSFER_REASONS[0] ?? "Outside Departmental Jurisdiction");
  const [handoverNotes, setHandoverNotes] = useState("");
  const [attachment, setAttachment] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setTargetDept(targetOptions[0]?.id ?? "records");
      setHandoverNotes("");
      setAttachment("");
      setError("");
    }
  }, [open, departmentId]);

  const handleSubmit = () => {
    if (handoverNotes.trim().length < 8) {
      setError("Mandatory handover notes are required (at least 8 characters).");
      return;
    }
    transferQuery(query.id, targetDept, reason, handoverNotes, attachment || undefined);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[88dvh] max-w-[430px] overflow-y-auto rounded-t-3xl px-5 pb-8">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-teal" />
            Inter-Department Transfer
          </SheetTitle>
          <SheetDescription>
            Forward {query.id} from {department.shortName} to another Giga Group department.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Target Department</Label>
            <div className="grid grid-cols-2 gap-2">
              {targetOptions.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setTargetDept(d.id)}
                  className={`rounded-xl border p-2.5 text-left text-xs font-semibold ${
                    targetDept === d.id ? "border-teal bg-teal-soft/70 text-foreground" : "border-border bg-card text-foreground"
                  }`}
                >
                  <p>{d.shortName}</p>
                  <p className="text-[10px] font-normal text-muted-foreground">HOD: {d.hod.name}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Transfer Reason</Label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-10 w-full rounded-xl border border-input bg-card px-3 text-xs font-medium"
            >
              {TRANSFER_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Mandatory Handover Notes</Label>
            <Textarea
              rows={3}
              value={handoverNotes}
              onChange={(e) => {
                setHandoverNotes(e.target.value);
                setError("");
              }}
              placeholder={`Explain what ${DEPARTMENTS[targetDept].shortName} needs to verify or action...`}
              className="rounded-xl text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => setAttachment(attachment ? "" : `${query.id}_Handover_Summary.pdf`)}
            className="flex w-full items-center justify-between rounded-xl border border-dashed border-border bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <span className="flex items-center gap-2">
              <Paperclip className="h-3.5 w-3.5 text-teal" />
              {attachment || "Attach supporting document (optional)"}
            </span>
            <span className="font-semibold text-teal">{attachment ? "Remove" : "Attach"}</span>
          </button>
          {error && <p className="text-xs font-medium text-destructive">{error}</p>}
          <Button onClick={handleSubmit} className="h-11 w-full rounded-xl bg-primary text-primary-foreground">
            Submit Transfer to {DEPARTMENTS[targetDept].shortName}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}