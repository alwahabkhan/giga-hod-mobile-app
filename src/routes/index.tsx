import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { HodProvider, useHod } from "@/context/HodContext";
import { SplashAndLogin } from "@/components/hod/SplashAndLogin";
import { MobileShell } from "@/components/hod/MobileShell";
import { HomeTab } from "@/components/hod/HomeTab";
import { QueriesTab } from "@/components/hod/QueriesTab";
import { QueryDetailView } from "@/components/hod/QueryDetailView";
import { TeamTab } from "@/components/hod/TeamTab";
import { CreateTaskSheet, TasksTab } from "@/components/hod/TasksTab";
import { MoreTab } from "@/components/hod/MoreTab";
import { BroadcastSheet } from "@/components/hod/CommunicationView";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Giga Group – HOD Mobile Portal" },
      {
        name: "description",
        content: "Interactive Head of Department mobile workspace for Giga Group client query supervision, team workload, and departmental tasks.",
      },
      { property: "og:title", content: "Giga Group – HOD Mobile Portal" },
      {
        property: "og:description",
        content: "Interactive Head of Department mobile workspace for Giga Group client query supervision, team workload, and departmental tasks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function HodAppContent() {
  const { authenticated, activeTab, selectedQueryId } = useHod();
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [taskDefaultEmp, setTaskDefaultEmp] = useState<string | undefined>(undefined);
  const [broadcastOpen, setBroadcastOpen] = useState(false);

  if (!authenticated) {
    return <SplashAndLogin />;
  }

  const openCreateTask = (employeeId?: string) => {
    setTaskDefaultEmp(employeeId);
    setCreateTaskOpen(true);
  };

  return (
    <MobileShell>
      {activeTab === "home" && (
        <HomeTab onQuickCreateTask={() => openCreateTask()} onQuickBroadcast={() => setBroadcastOpen(true)} />
      )}
      {activeTab === "queries" && (selectedQueryId ? <QueryDetailView queryId={selectedQueryId} /> : <QueriesTab />)}
      {activeTab === "team" && <TeamTab onCreateTaskForEmployee={(empId) => openCreateTask(empId)} />}
      {activeTab === "tasks" && <TasksTab onOpenCreateTask={() => openCreateTask()} />}
      {activeTab === "more" && <MoreTab onOpenBroadcast={() => setBroadcastOpen(true)} />}

      <CreateTaskSheet
        open={createTaskOpen}
        onOpenChange={setCreateTaskOpen}
        {...(taskDefaultEmp ? { defaultEmployeeId: taskDefaultEmp } : {})}
      />
      <BroadcastSheet open={broadcastOpen} onOpenChange={setBroadcastOpen} />
    </MobileShell>
  );
}

function Index() {
  return (
    <HodProvider>
      <HodAppContent />
    </HodProvider>
  );
}
