import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquare,
  Phone,
  Send,
  UserCheck,
} from "lucide-react";
import { useHod } from "@/context/HodContext";
import { formatShortDate, isQueryOverdue } from "@/lib/hod-metrics";
import { PriorityBadge, QueryStatusBadge } from "@/components/hod/StatusBadges";
import { AssignQuerySheet, PriorityDeadlineSheet, TransferQuerySheet } from "@/components/hod/QueryActionSheets";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function QueryDetailView({ queryId }: { queryId: string }) {
  const { queries, employees, openQuery, addQueryMessage, updateQueryStatus } = useHod();
  const query = queries.find((q) => q.id === queryId);
  const [channelTab, setChannelTab] = useState<"client" | "internal" | "timeline">("client");
  const [draft, setDraft] = useState("");
  const [assignOpen, setAssignOpen] = useState(false);
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalationNote, setEscalationNote] = useState("");

  if (!query) {
    return (
      <div className="p-4">
        <Button variant="ghost" onClick={() => openQuery(null)} className="mb-3 px-0 text-xs">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to Queries
        </Button>
        <div className="mobile-card p-6 text-center text-xs text-muted-foreground">Query not found in this department.</div>
      </div>
    );
  }

  const assignedEmp = employees.find((e) => e.id === query.assignedEmployeeId);
  const overdue = isQueryOverdue(query);
  const clientMessages = query.messages.filter((m) => m.channel === "client");
  const internalNotes = query.messages.filter((m) => m.channel === "internal");

  const handleSendMessage = () => {
    if (!draft.trim()) return;
    addQueryMessage(query.id, channelTab === "internal" ? "internal" : "client", draft);
    setDraft("");
  };

  return (
    <div className="space-y-4 px-5 py-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => openQuery(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-teal"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Queries
        </button>
        <span className="text-xs font-bold text-muted-foreground">{query.id}</span>
      </div>

      {/* Query Summary Card */}
      <section className="mobile-card p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={query.priority} />
          <QueryStatusBadge status={query.status} />
          {overdue && (
            <span className="rounded-full bg-destructive-soft px-2 py-0.5 text-[11px] font-semibold text-destructive">
              Overdue
            </span>
          )}
        </div>
        <h1 className="mt-2 text-base font-bold text-foreground">{query.subject}</h1>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{query.description}</p>

        {query.escalationReason && (
          <div className="mt-3 rounded-xl border border-destructive/30 bg-destructive-soft/70 p-3 text-xs text-destructive">
            <p className="flex items-center gap-1.5 font-bold">
              <AlertTriangle className="h-3.5 w-3.5" /> Escalation Reason
            </p>
            <p className="mt-1 text-foreground">{query.escalationReason}</p>
          </div>
        )}

        <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-border/70 pt-3 text-xs">
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase">Assigned To</p>
            <p className="mt-0.5 font-semibold text-foreground">{assignedEmp ? assignedEmp.name : "Unassigned"}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase">Due Date</p>
            <p className={`mt-0.5 font-semibold ${overdue ? "text-destructive" : "text-foreground"}`}>
              {formatShortDate(query.dueDate)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase">Received</p>
            <p className="mt-0.5 font-medium text-foreground">{formatShortDate(query.receivedDate)}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase">Category</p>
            <p className="mt-0.5 font-medium text-foreground">{query.category}</p>
          </div>
        </div>
      </section>

      {/* Authorized Client Context */}
      <section className="mobile-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Authorized Client Context</h2>
          <span className="text-[11px] font-semibold text-teal">{query.clientRef}</span>
        </div>
        <div className="mt-2.5 space-y-1.5 text-xs">
          <p className="text-sm font-bold text-foreground">{query.clientName}</p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Building2 className="h-3.5 w-3.5 text-teal" />
            {query.project} • Unit/Acc: <strong className="text-foreground">{query.accountRef}</strong>
          </p>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <Phone className="h-3.5 w-3.5 text-teal" />
            {query.clientPhone}
          </p>
        </div>
      </section>

      {/* HOD Supervision Action Bar */}
      <section className="mobile-card p-3.5">
        <p className="mb-2.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wide">
          HOD Supervision Controls
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button size="sm" onClick={() => setAssignOpen(true)} className="h-9 rounded-xl bg-primary text-xs text-primary-foreground">
            <UserCheck className="mr-1.5 h-3.5 w-3.5" />
            {assignedEmp ? "Reassign" : "Assign"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setPriorityOpen(true)} className="h-9 rounded-xl text-xs">
            <CalendarClock className="mr-1.5 h-3.5 w-3.5 text-teal" />
            Priority / Due
          </Button>
          <Button size="sm" variant="outline" onClick={() => setTransferOpen(true)} className="h-9 rounded-xl text-xs">
            <ArrowRightLeft className="mr-1.5 h-3.5 w-3.5 text-info" />
            Transfer Dept
          </Button>
          {query.status !== "Resolved" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setResolveOpen(true)}
              className="h-9 rounded-xl border-success/40 bg-success-soft/60 text-xs font-semibold text-success hover:bg-success-soft"
            >
              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
              Mark Resolved
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => updateQueryStatus(query.id, "In Progress", "Reopened by HOD")}
              className="h-9 rounded-xl text-xs"
            >
              Reopen Query
            </Button>
          )}
        </div>
        {query.status !== "Escalated" && query.status !== "Resolved" && (
          <button
            type="button"
            onClick={() => setEscalateOpen(true)}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-destructive-soft/70 py-2 text-xs font-semibold text-destructive hover:bg-destructive-soft"
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            Flag as Escalated
          </button>
        )}
      </section>

      {/* Conversation & Audit Timeline Tabs */}
      <section className="mobile-card overflow-hidden">
        <div className="grid grid-cols-3 border-b border-border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setChannelTab("client")}
            className={`rounded-lg py-2 text-[11px] font-semibold transition-colors ${
              channelTab === "client" ? "bg-card text-primary shadow-xs" : "text-muted-foreground"
            }`}
          >
            Client ({clientMessages.length})
          </button>
          <button
            type="button"
            onClick={() => setChannelTab("internal")}
            className={`rounded-lg py-2 text-[11px] font-semibold transition-colors ${
              channelTab === "internal" ? "bg-card text-primary shadow-xs" : "text-muted-foreground"
            }`}
          >
            Internal ({internalNotes.length})
          </button>
          <button
            type="button"
            onClick={() => setChannelTab("timeline")}
            className={`rounded-lg py-2 text-[11px] font-semibold transition-colors ${
              channelTab === "timeline" ? "bg-card text-primary shadow-xs" : "text-muted-foreground"
            }`}
          >
            Audit ({query.activities.length})
          </button>
        </div>

        <div className="p-4">
          {channelTab === "client" && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 rounded-lg bg-info-soft/70 px-2.5 py-1.5 text-[11px] text-info">
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                Client-visible thread. Replies appear in the Giga Client Mobile App.
              </div>
              {clientMessages.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">No client messages yet.</p>
              ) : (
                clientMessages.map((m) => (
                  <div key={m.id} className="rounded-xl bg-muted/50 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-foreground">{m.senderName}</span>
                      <span className="text-[10px] text-muted-foreground">{m.timestamp}</span>
                    </div>
                    <p className="text-[10px] font-medium text-teal">{m.senderRole}</p>
                    <p className="mt-1.5 leading-relaxed text-foreground">{m.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {channelTab === "internal" && (
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 rounded-lg bg-warning-soft/80 px-2.5 py-1.5 text-[11px] text-warning">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                Private internal notes. Strictly hidden from the client.
              </div>
              {internalNotes.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">No internal notes recorded yet.</p>
              ) : (
                internalNotes.map((m) => (
                  <div key={m.id} className="rounded-xl border border-warning/25 bg-warning-soft/35 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-foreground">{m.senderName}</span>
                      <span className="text-[10px] text-muted-foreground">{m.timestamp}</span>
                    </div>
                    <p className="text-[10px] font-medium text-muted-foreground">{m.senderRole}</p>
                    <p className="mt-1.5 leading-relaxed text-foreground">{m.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {channelTab === "timeline" && (
            <div className="space-y-3">
              {query.activities.map((a) => (
                <div key={a.id} className="flex items-start gap-2.5 text-xs">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
                  <div>
                    <p className="font-semibold text-foreground">{a.action}</p>
                    {a.detail && <p className="text-[11px] text-muted-foreground">{a.detail}</p>}
                    <p className="text-[10px] text-muted-foreground">
                      {a.actor} • {a.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {channelTab !== "timeline" && (
            <div className="mt-4 flex items-end gap-2 border-t border-border/70 pt-3">
              <Textarea
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  channelTab === "internal"
                    ? "Write a private internal supervision note..."
                    : "Send an official response to the client..."
                }
                className="min-h-[44px] flex-1 rounded-xl text-xs"
              />
              <Button
                type="button"
                size="icon"
                onClick={handleSendMessage}
                aria-label="Send message"
                className="h-10 w-10 shrink-0 rounded-xl bg-teal text-teal-foreground hover:bg-teal/90"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </section>

      <AssignQuerySheet query={query} open={assignOpen} onOpenChange={setAssignOpen} />
      <PriorityDeadlineSheet query={query} open={priorityOpen} onOpenChange={setPriorityOpen} />
      <TransferQuerySheet query={query} open={transferOpen} onOpenChange={setTransferOpen} />

      <AlertDialog open={resolveOpen} onOpenChange={setResolveOpen}>
        <AlertDialogContent className="max-w-[360px] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Mark Query as Resolved?</AlertDialogTitle>
            <AlertDialogDescription>
              Confirming will close {query.id} and update departmental resolution statistics.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => updateQueryStatus(query.id, "Resolved", "Verified and closed by HOD")}
              className="rounded-xl bg-success text-primary-foreground hover:bg-success/90"
            >
              Confirm Resolve
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={escalateOpen} onOpenChange={setEscalateOpen}>
        <AlertDialogContent className="max-w-[360px] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Flag Query as Escalated</AlertDialogTitle>
            <AlertDialogDescription>Provide a short escalation reason for audit tracking.</AlertDialogDescription>
          </AlertDialogHeader>
          <Textarea
            rows={2}
            value={escalationNote}
            onChange={(e) => setEscalationNote(e.target.value)}
            placeholder="e.g. SLA breached; requires urgent executive sign-off"
            className="rounded-xl text-xs"
          />
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                updateQueryStatus(query.id, "Escalated", escalationNote || "Escalated by HOD");
                setEscalationNote("");
              }}
              className="rounded-xl bg-destructive text-destructive-foreground"
            >
              Escalate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}