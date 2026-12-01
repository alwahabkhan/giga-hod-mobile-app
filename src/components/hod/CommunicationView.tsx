import { useState } from "react";
import { ArrowLeft, Lock, Megaphone, Send } from "lucide-react";
import { useHod } from "@/context/HodContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";

export function BroadcastSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { department, broadcastAnnouncement } = useHod();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [priority, setPriority] = useState<"Standard" | "Important">("Important");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError("Please enter both an announcement subject and message.");
      return;
    }
    broadcastAnnouncement(title, body, priority);
    setTitle("");
    setBody("");
    setError("");
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-w-[430px] rounded-t-3xl px-5 pb-8">
        <SheetHeader className="text-left">
          <SheetTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-teal" />
            Broadcast to {department.shortName} Staff
          </SheetTitle>
          <SheetDescription>Post an official internal notice to all employees in your department.</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="flex gap-2">
            {(["Important", "Standard"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriority(p)}
                className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                  priority === p ? "border-teal bg-teal text-teal-foreground" : "border-border bg-card text-foreground"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Announcement title"
            className="h-10 rounded-xl text-xs"
          />
          <Textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write instructions for your team..."
            className="rounded-xl text-xs"
          />
          {error && <p className="text-xs font-medium text-destructive">{error}</p>}
          <Button type="submit" className="h-11 w-full rounded-xl bg-primary text-primary-foreground">
            Send Department Broadcast
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}

export function CommunicationView({
  onBack,
  onOpenBroadcast,
}: {
  onBack: () => void;
  onOpenBroadcast: () => void;
}) {
  const { department, announcements, conversations, sendInboxMessage } = useHod();
  const [mode, setMode] = useState<"announcements" | "inbox">("announcements");
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const activeConv = conversations.find((c) => c.id === activeConvId);

  if (activeConv) {
    return (
      <div className="flex h-full flex-col px-5 py-4">
        <button
          type="button"
          onClick={() => setActiveConvId(null)}
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Staff Inbox
        </button>
        <div className="mobile-card mb-3 flex items-center justify-between p-3">
          <div>
            <p className="text-sm font-bold text-foreground">{activeConv.participantName}</p>
            <p className="text-[11px] text-muted-foreground">{activeConv.participantRole}</p>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-[10px] font-semibold text-warning">
            <Lock className="h-3 w-3" /> Private Staff
          </span>
        </div>
        <div className="flex-1 space-y-2.5 overflow-y-auto pb-4">
          {activeConv.messages.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">Start a private staff conversation.</p>
          ) : (
            activeConv.messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-2xl p-3 text-xs ${
                  m.isHod
                    ? "ml-auto bg-primary text-primary-foreground"
                    : "mr-auto border border-border bg-card text-foreground"
                }`}
              >
                <p>{m.text}</p>
                <p className={`mt-1 text-[10px] ${m.isHod ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                  {m.timestamp}
                </p>
              </div>
            ))
          )}
        </div>
        <div className="flex items-center gap-2 pt-2">
          <Input
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write internal staff message..."
            className="h-10 rounded-xl bg-card text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter" && reply.trim()) {
                sendInboxMessage(activeConv.id, reply);
                setReply("");
              }
            }}
          />
          <Button
            size="icon"
            onClick={() => {
              if (!reply.trim()) return;
              sendInboxMessage(activeConv.id, reply);
              setReply("");
            }}
            aria-label="Send staff message"
            className="h-10 w-10 shrink-0 rounded-xl bg-teal text-teal-foreground"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-5 py-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to More
        </button>
        <Button size="sm" onClick={onOpenBroadcast} className="h-8 rounded-xl bg-teal px-3 text-xs font-semibold text-teal-foreground">
          <Megaphone className="mr-1 h-3.5 w-3.5" /> Broadcast
        </Button>
      </div>

      <div className="grid grid-cols-2 rounded-xl bg-muted p-1">
        <button
          type="button"
          onClick={() => setMode("announcements")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            mode === "announcements" ? "bg-card text-primary shadow-xs" : "text-muted-foreground"
          }`}
        >
          Bulletin Board ({announcements.length})
        </button>
        <button
          type="button"
          onClick={() => setMode("inbox")}
          className={`rounded-lg py-2 text-xs font-semibold ${
            mode === "inbox" ? "bg-card text-primary shadow-xs" : "text-muted-foreground"
          }`}
        >
          Staff Inbox ({conversations.length})
        </button>
      </div>

      {mode === "announcements" ? (
        <div className="space-y-3">
          {announcements.map((a) => (
            <div key={a.id} className="mobile-card p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    a.priority === "Important" ? "bg-warning-soft text-warning" : "bg-info-soft text-info"
                  }`}
                >
                  {a.priority}
                </span>
                <span className="text-[10px] text-muted-foreground">{a.timestamp}</span>
              </div>
              <h3 className="mt-1.5 text-sm font-bold text-foreground">{a.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{a.body}</p>
              <p className="mt-2 text-[10px] font-medium text-teal">
                Posted by {a.author} • Seen by {a.readCount} {department.shortName} staff
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 rounded-xl bg-warning-soft/70 px-3 py-2 text-[11px] text-warning">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            Private internal staff communication only — never visible to clients.
          </div>
          {conversations.map((c) => {
            const last = c.messages[c.messages.length - 1];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveConvId(c.id)}
                className="mobile-card flex w-full items-center gap-3 p-3.5 text-left"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">
                  {c.participantInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-foreground">{c.participantName}</p>
                    <span className="text-[10px] text-muted-foreground">{last?.timestamp ?? ""}</span>
                  </div>
                  <p className="text-[10px] font-medium text-teal">
                    {c.participantRole} {c.relatedRef ? `• ${c.relatedRef}` : ""}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {last?.text ?? "No messages yet"}
                  </p>
                </div>
                {c.unreadCount > 0 && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal text-[10px] font-bold text-teal-foreground">
                    {c.unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}