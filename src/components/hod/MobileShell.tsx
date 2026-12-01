import { useState, type ReactNode } from "react";
import {
  Bell,
  Building2,
  Check,
  CheckSquare,
  ChevronDown,
  Home,
  LayoutGrid,
  MessageSquareText,
  Users,
} from "lucide-react";
import { DEPARTMENT_LIST } from "@/data/departments";
import { useHod } from "@/context/HodContext";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { MainTab } from "@/types/hod";

const NAV_ITEMS: { id: MainTab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "queries", label: "Queries", icon: MessageSquareText },
  { id: "team", label: "Team", icon: Users },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "more", label: "More", icon: LayoutGrid },
];

export function MobileShell({ children }: { children: ReactNode }) {
  const {
    department,
    departmentId,
    activeTab,
    setActiveTab,
    unreadNotificationCount,
    openMoreView,
    switchDepartment,
    queries,
  } = useHod();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const unassignedCount = queries.filter((q) => q.assignedEmployeeId === null && q.status !== "Resolved").length;

  return (
    <div className="relative min-h-screen bg-background">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-background/90 px-5 pb-3 pt-[max(env(safe-area-inset-top),18px)] backdrop-blur">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary">
            <Building2 className="h-5 w-5 text-gold" />
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => setSwitcherOpen(true)}
              className="flex items-center gap-1 text-left"
            >
              <span className="truncate font-display text-[17px] font-semibold text-primary">{department.name}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-gold-deep" />
            </button>
            <p className="truncate text-[12px] text-muted-foreground">
              {department.hod.name}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Open notifications"
            onClick={() => openMoreView("notifications")}
            className="relative grid h-10 w-10 place-items-center rounded-full bg-card text-primary shadow-card"
          >
            <Bell className="h-[19px] w-[19px]" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-black">
                {unreadNotificationCount}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label="Open HOD profile"
            onClick={() => openMoreView("profile")}
            className="grid h-10 w-10 place-items-center rounded-full bg-primary text-xs font-bold text-gold"
          >
            {department.hod.initials}
          </button>
        </div>
      </header>

      <main className="pb-safe-nav">{children}</main>

      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t bg-card/95 px-2 pb-[max(env(safe-area-inset-bottom),10px)] pt-2 backdrop-blur"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className="relative flex flex-col items-center gap-1 py-1.5"
              >
                <span
                  className={`grid h-8 w-10 place-items-center rounded-full transition-colors ${
                    active ? "bg-primary text-gold" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.7} />
                </span>
                <span className={`text-[10px] font-medium ${active ? "text-primary" : "text-muted-foreground"}`}>{label}</span>
                {id === "queries" && unassignedCount > 0 && (
                  <span className="absolute top-0.5 right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-black">
                    {unassignedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quick Department Switcher Sheet */}
      <Sheet open={switcherOpen} onOpenChange={setSwitcherOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-[430px] rounded-t-3xl px-5 pb-8">
          <SheetHeader className="text-left">
            <SheetTitle>Switch Department Workspace</SheetTitle>
            <SheetDescription>
              Demo switcher to preview HOD supervision across Giga Group&apos;s 5 departments.
            </SheetDescription>
          </SheetHeader>
          <div className="mt-4 space-y-2">
            {DEPARTMENT_LIST.map((dept) => {
              const current = dept.id === departmentId;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => {
                    switchDepartment(dept.id);
                    setSwitcherOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-colors ${
                    current ? "border-teal bg-teal-soft/60" : "border-border bg-card hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">
                      {dept.code}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{dept.name}</p>
                      <p className="text-xs text-muted-foreground">
                        HOD: {dept.hod.name} ({dept.hod.employeeId})
                      </p>
                    </div>
                  </div>
                  {current && <Check className="h-5 w-5 text-teal" />}
                </button>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}