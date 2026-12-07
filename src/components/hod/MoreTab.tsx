import { useState } from "react";
import {
  ArrowLeft,
  ArrowRightLeft,
  BarChart3,
  Bell,
  Building2,
  ChevronRight,
  HelpCircle,
  Lock,
  LogOut,
  Megaphone,
  RotateCcw,
  Settings,
  Shield,
  UserCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { DEPARTMENT_LIST, DEPARTMENTS } from "@/data/departments";
import { useHod } from "@/context/HodContext";
import { PerformanceView } from "@/components/hod/PerformanceView";
import { NotificationsView } from "@/components/hod/NotificationsView";
import { CommunicationView } from "@/components/hod/CommunicationView";
import { TransferStatusBadge } from "@/components/hod/StatusBadges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export function MoreTab({ onOpenBroadcast }: { onOpenBroadcast: () => void }) {
  const {
    department,
    departmentId,
    moreSubView,
    setMoreSubView,
    transfers,
    unreadNotificationCount,
    switchDepartment,
    logout,
    resetDemoData,
  } = useHod();
  const [escalationsPush, setEscalationsPush] = useState(true);
  const [overdueAlerts, setOverdueAlerts] = useState(true);
  const [newPass, setNewPass] = useState("");

  if (moreSubView === "performance") return <PerformanceView onBack={() => setMoreSubView("hub")} />;
  if (moreSubView === "notifications") return <NotificationsView onBack={() => setMoreSubView("hub")} />;
  if (moreSubView === "communication") {
    return <CommunicationView onBack={() => setMoreSubView("hub")} onOpenBroadcast={onOpenBroadcast} />;
  }

  if (moreSubView === "transfers") {
    return (
      <div className="space-y-4 px-5 py-4">
        <button type="button" onClick={() => setMoreSubView("hub")} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to More
        </button>
        <h1 className="text-base font-bold text-foreground">Inter-Department Transfers</h1>
        {transfers.length === 0 ? (
          <div className="mobile-card p-6 text-center text-xs text-muted-foreground">No transfers recorded for this department.</div>
        ) : (
          <div className="space-y-3">
            {transfers.map((tr) => (
              <div key={tr.id} className="mobile-card p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-muted-foreground">
                    {tr.id} • {tr.queryId}
                  </span>
                  <TransferStatusBadge status={tr.status} />
                </div>
                <p className="mt-1.5 text-sm font-bold text-foreground">{tr.querySubject}</p>
                <p className="mt-1 font-semibold text-teal">
                  {DEPARTMENTS[tr.fromDepartmentId].shortName} → {DEPARTMENTS[tr.toDepartmentId].shortName}
                </p>
                <p className="mt-1 text-muted-foreground">{tr.handoverNotes}</p>
                <p className="mt-2 text-[10px] text-muted-foreground">
                  Requested by {tr.requestedBy} • {tr.timestamp}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (moreSubView === "profile") {
    const hod = department.hod;
    return (
      <div className="space-y-4 px-5 py-4">
        <button type="button" onClick={() => setMoreSubView("hub")} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to More
        </button>
        <section className="mobile-card p-5 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-primary-foreground">
            {hod.initials}
          </div>
          <h1 className="mt-3 text-base font-bold text-foreground">{hod.name}</h1>
          <p className="text-xs font-semibold text-teal">{hod.designation}</p>
          <p className="text-xs text-muted-foreground">{department.name}</p>
        </section>
        <section className="mobile-card divide-y divide-border text-xs">
          <div className="flex justify-between p-3.5">
            <span className="text-muted-foreground">Employee ID</span>
            <span className="font-semibold text-foreground">{hod.employeeId}</span>
          </div>
          <div className="flex justify-between p-3.5">
            <span className="text-muted-foreground">Official Email</span>
            <span className="font-semibold text-foreground">{hod.email}</span>
          </div>
          <div className="flex justify-between p-3.5">
            <span className="text-muted-foreground">Contact Number</span>
            <span className="font-semibold text-foreground">{hod.phone}</span>
          </div>
          <div className="flex justify-between p-3.5">
            <span className="text-muted-foreground">Employment Status</span>
            <span className="rounded-full bg-success-soft px-2 py-0.5 font-semibold text-success">{hod.status}</span>
          </div>
        </section>
        {department.responsibilities && department.responsibilities.length > 0 && (
          <section className="mobile-card p-4">
            <h2 className="text-xs font-bold uppercase text-muted-foreground">Team responsibilities</h2>
            <ul className="mt-3 space-y-3">
              {department.responsibilities.map((item) => (
                <li key={item.title}>
                  <p className="text-xs font-semibold text-foreground">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{item.detail}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="rounded-xl bg-muted p-3 text-[11px] text-muted-foreground">
          Department assignment and organizational role permissions are governed by Giga Group Super Admin and cannot be edited here.
        </p>
      </div>
    );
  }

  if (moreSubView === "settings") {
    return (
      <div className="space-y-4 px-5 py-4">
        <button type="button" onClick={() => setMoreSubView("hub")} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to More
        </button>
        <h1 className="text-base font-bold text-foreground">Account &amp; App Settings</h1>

        <section className="mobile-card space-y-3 p-4">
          <h2 className="text-xs font-bold text-muted-foreground uppercase">Notification Preferences</h2>
          <div className="flex items-center justify-between text-xs">
            <span>Escalation &amp; Urgent Alerts</span>
            <Switch checked={escalationsPush} onCheckedChange={setEscalationsPush} />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span>Overdue SLA Reminders</span>
            <Switch checked={overdueAlerts} onCheckedChange={setOverdueAlerts} />
          </div>
        </section>

        <section className="mobile-card space-y-2.5 p-4">
          <h2 className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase">
            <Lock className="h-3.5 w-3.5 text-teal" /> Change Password
          </h2>
          <Input
            type="password"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="Enter new password"
            className="h-10 rounded-xl text-xs"
          />
          <Button
            size="sm"
            onClick={() => {
              if (newPass.trim().length < 6) {
                toast.error("Password must be at least 6 characters.");
                return;
              }
              setNewPass("");
              toast.success("HOD password updated");
            }}
            className="h-9 w-full rounded-xl bg-primary text-xs text-primary-foreground"
          >
            Update Password
          </Button>
        </section>

        <section className="mobile-card space-y-2 p-4 text-xs text-muted-foreground">
          <h2 className="flex items-center gap-1.5 text-xs font-bold text-foreground uppercase">
            <Shield className="h-3.5 w-3.5 text-teal" /> Privacy &amp; Access Scope
          </h2>
          <p>HOD role is strictly scoped to {department.name}. Internal staff notes remain hidden from Client Mobile App.</p>
          <p className="flex items-center gap-1.5 pt-1 text-foreground">
            <HelpCircle className="h-3.5 w-3.5 text-teal" /> IT Helpdesk: it.support@gigagroup.com
          </p>
        </section>

        <Button variant="outline" onClick={resetDemoData} className="h-10 w-full rounded-xl text-xs font-semibold">
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset Demo Seed Data
        </Button>
      </div>
    );
  }

  const menuItems = [
    { id: "performance" as const, label: "Department Performance", desc: "KPI charts, SLA & staff rankings", icon: BarChart3 },
    { id: "transfers" as const, label: "Department Transfers", desc: `${transfers.length} transfer records`, icon: ArrowRightLeft },
    {
      id: "notifications" as const,
      label: "Notifications Center",
      desc: unreadNotificationCount > 0 ? `${unreadNotificationCount} unread alerts` : "All caught up",
      icon: Bell,
    },
    { id: "communication" as const, label: "Team Bulletin & Inbox", desc: "Broadcasts & private staff chats", icon: Megaphone },
    { id: "profile" as const, label: "HOD Profile", desc: `${department.hod.name} • ${department.hod.employeeId}`, icon: UserCircle2 },
    { id: "settings" as const, label: "Settings & Security", desc: "Alerts, password, privacy & help", icon: Settings },
  ];

  return (
    <div className="space-y-4 px-5 py-4">
      <section className="mobile-card flex items-center gap-3 p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-primary-foreground">
          {department.hod.initials}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-bold text-foreground">{department.hod.name}</h1>
          <p className="text-xs font-semibold text-teal">{department.name}</p>
          <p className="text-[11px] text-muted-foreground">{department.hod.employeeId} • Head of Department</p>
        </div>
      </section>

      <section className="mobile-card divide-y divide-border overflow-hidden">
        {menuItems.map(({ id, label, desc, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setMoreSubView(id)}
            className="flex w-full items-center justify-between p-3.5 text-left transition-colors hover:bg-muted/40"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-soft text-teal">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-foreground">{label}</p>
                <p className="text-[11px] text-muted-foreground">{desc}</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        ))}
      </section>

      {/* Quick Department Switcher */}
      <section className="mobile-card p-4">
        <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Building2 className="h-4 w-4 text-teal" /> Switch Demo Department
        </p>
        <div className="flex flex-wrap gap-1.5">
          {DEPARTMENT_LIST.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => switchDepartment(d.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                d.id === departmentId ? "bg-teal text-teal-foreground" : "border border-border bg-card text-foreground"
              }`}
            >
              {d.shortName}
            </button>
          ))}
        </div>
      </section>

      <Button
        variant="outline"
        onClick={logout}
        className="h-11 w-full rounded-xl border-destructive/30 text-xs font-semibold text-destructive hover:bg-destructive-soft"
      >
        <LogOut className="mr-1.5 h-4 w-4" /> Sign Out of HOD Portal
      </Button>
    </div>
  );
}