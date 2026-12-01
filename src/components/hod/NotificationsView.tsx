import { useState } from "react";
import { ArrowLeft, Bell, CheckCheck } from "lucide-react";
import { useHod } from "@/context/HodContext";
import { Button } from "@/components/ui/button";
import type { NotificationCategory, NotificationItem } from "@/types/hod";

type NotifFilter = "All" | "Unread" | NotificationCategory;

export function NotificationsView({ onBack }: { onBack: () => void }) {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setActiveTab,
    openQuery,
    openTask,
    openEmployee,
  } = useHod();
  const [filter, setFilter] = useState<NotifFilter>("All");

  const filtered = notifications.filter((n) => {
    if (filter === "All") return true;
    if (filter === "Unread") return !n.read;
    return n.category === filter;
  });

  const handleOpen = (n: NotificationItem) => {
    markNotificationRead(n.id);
    if (n.targetType === "query" && n.targetId) {
      setActiveTab("queries");
      openQuery(n.targetId);
    } else if (n.targetType === "task" && n.targetId) {
      setActiveTab("tasks");
      openTask(n.targetId);
    } else if (n.targetType === "employee" && n.targetId) {
      setActiveTab("team");
      openEmployee(n.targetId);
    }
  };

  const filters: { id: NotifFilter; label: string }[] = [
    { id: "All", label: "All" },
    { id: "Unread", label: "Unread" },
    { id: "query", label: "Query Updates" },
    { id: "task", label: "Task Updates" },
    { id: "team", label: "Team Updates" },
  ];

  return (
    <div className="space-y-4 px-5 py-4">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to More
        </button>
        <Button variant="ghost" size="sm" onClick={markAllNotificationsRead} className="h-8 px-2 text-xs font-semibold text-teal">
          <CheckCheck className="mr-1 h-3.5 w-3.5" /> Mark all read
        </Button>
      </div>

      <h1 className="text-base font-bold text-foreground">Notifications Center</h1>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
              filter === f.id ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mobile-card py-10 text-center text-xs text-muted-foreground">
          <Bell className="mx-auto mb-2 h-6 w-6 text-muted-foreground/50" />
          No notifications in this filter.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleOpen(n)}
              className={`mobile-card block w-full p-3.5 text-left transition-colors ${
                n.read ? "opacity-80" : "border-l-4 border-l-teal"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-foreground">{n.title}</p>
                {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-teal" />}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{n.description}</p>
              <p className="mt-1.5 text-[10px] font-medium text-muted-foreground">{n.timestamp}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}