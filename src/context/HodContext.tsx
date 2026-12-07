import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { DEPARTMENTS } from "@/data/departments";
import {
  FINANCE_ANNOUNCEMENTS,
  FINANCE_CONVERSATIONS,
  FINANCE_EMPLOYEES,
  FINANCE_EVENTS,
  FINANCE_NOTIFICATIONS,
  FINANCE_QUERIES,
  FINANCE_TASKS,
  FINANCE_TRANSFERS,
} from "@/data/seedFinance";
import {
  OTHER_ANNOUNCEMENTS,
  OTHER_CONVERSATIONS,
  OTHER_EMPLOYEES,
  OTHER_EVENTS,
  OTHER_NOTIFICATIONS,
  OTHER_QUERIES,
  OTHER_TASKS,
  OTHER_TRANSFERS,
} from "@/data/seedOtherDepartments";
import type {
  AnnouncementItem,
  DepartmentEvent,
  DepartmentId,
  DepartmentInfo,
  Employee,
  InboxConversation,
  MainTab,
  MoreSubView,
  NotificationItem,
  PriorityLevel,
  QueryFilterTab,
  QueryItem,
  QueryStatus,
  TaskFilterTab,
  TaskItem,
  TaskStatus,
  TransferRecord,
} from "@/types/hod";

const STORAGE_KEY = "giga_hod_portal_state_v2";

interface PersistedState {
  authenticated: boolean;
  departmentId: DepartmentId;
  employees: Employee[];
  queries: QueryItem[];
  tasks: TaskItem[];
  transfers: TransferRecord[];
  notifications: NotificationItem[];
  announcements: AnnouncementItem[];
  conversations: InboxConversation[];
  events: DepartmentEvent[];
}

function createInitialState(): PersistedState {
  return {
    authenticated: false,
    departmentId: "finance",
    employees: [...FINANCE_EMPLOYEES, ...OTHER_EMPLOYEES],
    queries: [...FINANCE_QUERIES, ...OTHER_QUERIES],
    tasks: [...FINANCE_TASKS, ...OTHER_TASKS],
    transfers: [...FINANCE_TRANSFERS, ...OTHER_TRANSFERS],
    notifications: [...FINANCE_NOTIFICATIONS, ...OTHER_NOTIFICATIONS],
    announcements: [...FINANCE_ANNOUNCEMENTS, ...OTHER_ANNOUNCEMENTS],
    conversations: [...FINANCE_CONVERSATIONS, ...OTHER_CONVERSATIONS],
    events: [...FINANCE_EVENTS, ...OTHER_EVENTS],
  };
}

function nowStamp(): string {
  return "25 Nov, Just now";
}

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).slice(-5).toUpperCase()}`;
}

interface HodContextValue {
  hydrated: boolean;
  authenticated: boolean;
  department: DepartmentInfo;
  departmentId: DepartmentId;
  activeTab: MainTab;
  moreSubView: MoreSubView;
  queryFilter: QueryFilterTab;
  taskFilter: TaskFilterTab;
  selectedQueryId: string | null;
  selectedEmployeeId: string | null;
  selectedTaskId: string | null;
  employees: Employee[];
  queries: QueryItem[];
  tasks: TaskItem[];
  transfers: TransferRecord[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  announcements: AnnouncementItem[];
  conversations: InboxConversation[];
  events: DepartmentEvent[];
  login: (deptId: DepartmentId) => void;
  logout: () => void;
  switchDepartment: (deptId: DepartmentId) => void;
  setActiveTab: (tab: MainTab) => void;
  setMoreSubView: (view: MoreSubView) => void;
  setQueryFilter: (filter: QueryFilterTab) => void;
  setTaskFilter: (filter: TaskFilterTab) => void;
  openQuery: (queryId: string | null) => void;
  openEmployee: (employeeId: string | null) => void;
  openTask: (taskId: string | null) => void;
  navigateToFilteredQueries: (filter: QueryFilterTab) => void;
  openMoreView: (view: MoreSubView) => void;
  assignQuery: (queryId: string, employeeId: string, remarks: string, priority?: PriorityLevel, dueDate?: string) => void;
  reassignQuery: (queryId: string, newEmployeeId: string, reason: string, remarks: string) => void;
  updateQueryPriorityAndDeadline: (queryId: string, priority: PriorityLevel, dueDate: string, remark: string) => void;
  addQueryMessage: (queryId: string, channel: "client" | "internal", text: string) => void;
  updateQueryStatus: (queryId: string, status: QueryStatus, remark?: string) => void;
  transferQuery: (
    queryId: string,
    targetDeptId: DepartmentId,
    reason: string,
    handoverNotes: string,
    attachmentName?: string,
  ) => void;
  createTask: (input: {
    title: string;
    description: string;
    category: string;
    assignedEmployeeId: string;
    priority: PriorityLevel;
    startDate: string;
    dueDate: string;
    relatedQueryId?: string;
    instructions: string;
    attachmentName?: string;
  }) => void;
  updateTask: (
    taskId: string,
    patch: Partial<Pick<TaskItem, "status" | "progress" | "priority" | "dueDate" | "assignedEmployeeId" | "checklist">>,
    remark?: string,
  ) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  broadcastAnnouncement: (title: string, body: string, priority: "Standard" | "Important") => void;
  sendInboxMessage: (conversationId: string, text: string, attachmentName?: string) => void;
  startEmployeeConversation: (employee: Employee) => string;
  resetDemoData: () => void;
}

const HodContext = createContext<HodContextValue | null>(null);

export function HodProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTabState] = useState<MainTab>("home");
  const [moreSubView, setMoreSubView] = useState<MoreSubView>("hub");
  const [queryFilter, setQueryFilter] = useState<QueryFilterTab>("All");
  const [taskFilter, setTaskFilter] = useState<TaskFilterTab>("All");
  const [selectedQueryId, setSelectedQueryId] = useState<string | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed && parsed.departmentId && Array.isArray(parsed.queries)) {
          setState((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const department = DEPARTMENTS[state.departmentId];
  const hodName = `${department.hod.name} (HOD)`;

  const scoped = useMemo(() => {
    const d = state.departmentId;
    const employees = state.employees.filter((e) => e.departmentId === d);
    const queries = state.queries.filter((q) => q.departmentId === d);
    const tasks = state.tasks.filter((t) => t.departmentId === d);
    const transfers = state.transfers.filter((t) => t.fromDepartmentId === d || t.toDepartmentId === d);
    const notifications = state.notifications.filter((n) => n.departmentId === d);
    const announcements = state.announcements.filter((a) => a.departmentId === d);
    const conversations = state.conversations.filter((c) => c.departmentId === d);
    const events = state.events.filter((e) => e.departmentId === d);
    const unreadNotificationCount = notifications.filter((n) => !n.read).length;
    return {
      employees,
      queries,
      tasks,
      transfers,
      notifications,
      unreadNotificationCount,
      announcements,
      conversations,
      events,
    };
  }, [state]);

  const setActiveTab = (tab: MainTab) => {
    setActiveTabState(tab);
    setSelectedQueryId(null);
    setSelectedEmployeeId(null);
    setSelectedTaskId(null);
    if (tab === "more") setMoreSubView("hub");
  };

  const login = (deptId: DepartmentId) => {
    setState((prev) => ({ ...prev, authenticated: true, departmentId: deptId }));
    setActiveTabState("home");
    toast.success(`Signed in as ${DEPARTMENTS[deptId].hod.name} (${DEPARTMENTS[deptId].shortName} HOD)`);
  };

  const logout = () => {
    setState((prev) => ({ ...prev, authenticated: false }));
    setActiveTab("home");
    toast.info("Signed out of HOD Portal");
  };

  const switchDepartment = (deptId: DepartmentId) => {
    setState((prev) => ({ ...prev, departmentId: deptId }));
    setSelectedQueryId(null);
    setSelectedEmployeeId(null);
    setSelectedTaskId(null);
    setQueryFilter("All");
    setTaskFilter("All");
    toast.success(`Switched workspace to ${DEPARTMENTS[deptId].name}`);
  };

  const navigateToFilteredQueries = (filter: QueryFilterTab) => {
    setQueryFilter(filter);
    setSelectedQueryId(null);
    setActiveTabState("queries");
  };

  const openMoreView = (view: MoreSubView) => {
    setSelectedQueryId(null);
    setSelectedEmployeeId(null);
    setSelectedTaskId(null);
    setActiveTabState("more");
    setMoreSubView(view);
  };

  const assignQuery: HodContextValue["assignQuery"] = (queryId, employeeId, remarks, priority, dueDate) => {
    const emp = state.employees.find((e) => e.id === employeeId);
    if (!emp || emp.departmentId !== state.departmentId) return;
    const stamp = nowStamp();
    setState((prev) => ({
      ...prev,
      queries: prev.queries.map((q) => {
        if (q.id !== queryId) return q;
        const nextMessages = remarks.trim()
          ? [
              ...q.messages,
              {
                id: nextId("msg"),
                channel: "internal" as const,
                senderName: department.hod.name,
                senderRole: "Head of Department",
                text: `Assignment instruction: ${remarks.trim()}`,
                timestamp: stamp,
              },
            ]
          : q.messages;
        return {
          ...q,
          assignedEmployeeId: employeeId,
          assignedDate: "2026-11-25",
          status: q.status === "New" ? "Assigned" : q.status,
          priority: priority ?? q.priority,
          dueDate: dueDate ?? q.dueDate,
          messages: nextMessages,
          activities: [
            {
              id: nextId("act"),
              action: `Assigned to ${emp.name}`,
              actor: hodName,
              timestamp: stamp,
              ...(remarks.trim() ? { detail: remarks.trim() } : {}),
            },
            ...q.activities,
          ],
        };
      }),
      events: [
        {
          id: nextId("ev"),
          departmentId: prev.departmentId,
          title: `${queryId} assigned to ${emp.name}`,
          subtitle: remarks.trim() || "Assigned from HOD workspace",
          timestamp: stamp,
          type: "query",
          targetId: queryId,
        },
        ...prev.events,
      ],
      notifications: [
        {
          id: nextId("not"),
          departmentId: prev.departmentId,
          category: "query",
          title: `Query Assigned to ${emp.name}`,
          description: `${queryId} has been assigned and employee notified.`,
          timestamp: stamp,
          read: true,
          targetType: "query",
          targetId: queryId,
        },
        ...prev.notifications,
      ],
    }));
    toast.success(`${queryId} assigned to ${emp.name}`);
  };

  const reassignQuery: HodContextValue["reassignQuery"] = (queryId, newEmployeeId, reason, remarks) => {
    const emp = state.employees.find((e) => e.id === newEmployeeId);
    if (!emp || emp.departmentId !== state.departmentId) return;
    const stamp = nowStamp();
    setState((prev) => ({
      ...prev,
      queries: prev.queries.map((q) => {
        if (q.id !== queryId) return q;
        const note = `Reassigned to ${emp.name} (${reason})${remarks.trim() ? ` — ${remarks.trim()}` : ""}`;
        return {
          ...q,
          assignedEmployeeId: newEmployeeId,
          assignedDate: "2026-11-25",
          status: q.status === "Escalated" ? "In Progress" : q.status,
          messages: [
            ...q.messages,
            {
              id: nextId("msg"),
              channel: "internal",
              senderName: department.hod.name,
              senderRole: "Head of Department",
              text: note,
              timestamp: stamp,
            },
          ],
          activities: [
            { id: nextId("act"), action: `Reassigned to ${emp.name}`, actor: hodName, timestamp: stamp, detail: reason },
            ...q.activities,
          ],
        };
      }),
      events: [
        {
          id: nextId("ev"),
          departmentId: prev.departmentId,
          title: `${queryId} reassigned to ${emp.name}`,
          subtitle: reason,
          timestamp: stamp,
          type: "query",
          targetId: queryId,
        },
        ...prev.events,
      ],
    }));
    toast.success(`${queryId} reassigned to ${emp.name}`);
  };

  const updateQueryPriorityAndDeadline: HodContextValue["updateQueryPriorityAndDeadline"] = (
    queryId,
    priority,
    dueDate,
    remark,
  ) => {
    const stamp = nowStamp();
    setState((prev) => ({
      ...prev,
      queries: prev.queries.map((q) => {
        if (q.id !== queryId) return q;
        return {
          ...q,
          priority,
          dueDate,
          slaLabel: dueDate < "2026-11-25" ? "Overdue" : dueDate === "2026-11-25" ? "Due today" : "On track",
          activities: [
            {
              id: nextId("act"),
              action: `Updated priority (${priority}) & deadline (${dueDate})`,
              actor: hodName,
              timestamp: stamp,
              ...(remark.trim() ? { detail: remark.trim() } : {}),
            },
            ...q.activities,
          ],
        };
      }),
    }));
    toast.success(`Updated priority and deadline for ${queryId}`);
  };

  const addQueryMessage: HodContextValue["addQueryMessage"] = (queryId, channel, text) => {
    if (!text.trim()) return;
    const stamp = nowStamp();
    setState((prev) => ({
      ...prev,
      queries: prev.queries.map((q) => {
        if (q.id !== queryId) return q;
        return {
          ...q,
          messages: [
            ...q.messages,
            {
              id: nextId("msg"),
              channel,
              senderName: department.hod.name,
              senderRole: "Head of Department",
              text: text.trim(),
              timestamp: stamp,
            },
          ],
          activities: [
            {
              id: nextId("act"),
              action: channel === "internal" ? "Internal note added" : "Client response sent",
              actor: hodName,
              timestamp: stamp,
            },
            ...q.activities,
          ],
        };
      }),
    }));
    toast.success(channel === "internal" ? "Internal note saved" : "Client response sent");
  };

  const updateQueryStatus: HodContextValue["updateQueryStatus"] = (queryId, status, remark) => {
    const stamp = nowStamp();
    setState((prev) => ({
      ...prev,
      queries: prev.queries.map((q) => {
        if (q.id !== queryId) return q;
        return {
          ...q,
          status,
          ...(status === "Escalated" && remark?.trim() ? { escalationReason: remark.trim() } : {}),
          ...(status === "Resolved" ? { slaLabel: "Resolved" } : {}),
          activities: [
            {
              id: nextId("act"),
              action: `Status changed to ${status}`,
              actor: hodName,
              timestamp: stamp,
              ...(remark?.trim() ? { detail: remark.trim() } : {}),
            },
            ...q.activities,
          ],
        };
      }),
      events: [
        {
          id: nextId("ev"),
          departmentId: prev.departmentId,
          title: `${queryId} marked ${status}`,
          subtitle: remark?.trim() || `Updated by ${department.hod.name}`,
          timestamp: stamp,
          type: status === "Escalated" ? "escalation" : "query",
          targetId: queryId,
        },
        ...prev.events,
      ],
    }));
    toast.success(`${queryId} marked as ${status}`);
  };

  const transferQuery: HodContextValue["transferQuery"] = (
    queryId,
    targetDeptId,
    reason,
    handoverNotes,
    attachmentName,
  ) => {
    const q = state.queries.find((item) => item.id === queryId);
    if (!q || targetDeptId === state.departmentId) return;
    const targetDept = DEPARTMENTS[targetDeptId];
    const stamp = nowStamp();
    const trfId = nextId("TRF");
    const record: TransferRecord = {
      id: trfId,
      queryId,
      querySubject: q.subject,
      fromDepartmentId: state.departmentId,
      toDepartmentId: targetDeptId,
      reason,
      handoverNotes: handoverNotes.trim(),
      ...(attachmentName ? { attachmentName } : {}),
      status: "Transfer Requested",
      requestedBy: department.hod.name,
      timestamp: stamp,
    };
    setState((prev) => ({
      ...prev,
      transfers: [record, ...prev.transfers],
      queries: prev.queries.map((item) =>
        item.id === queryId
          ? {
              ...item,
              status: "Under Review",
              activities: [
                {
                  id: nextId("act"),
                  action: `Transfer requested to ${targetDept.name}`,
                  actor: hodName,
                  timestamp: stamp,
                  detail: `${reason} — ${handoverNotes.trim()}`,
                },
                ...item.activities,
              ],
            }
          : item,
      ),
      events: [
        {
          id: nextId("ev"),
          departmentId: prev.departmentId,
          title: `Transfer requested for ${queryId}`,
          subtitle: `To ${targetDept.name} • ${reason}`,
          timestamp: stamp,
          type: "transfer",
          targetId: queryId,
        },
        ...prev.events,
      ],
      notifications: [
        {
          id: nextId("not"),
          departmentId: targetDeptId,
          category: "query",
          title: `Incoming Transfer from ${department.shortName}`,
          description: `${queryId} (${q.subject}) transfer requested by ${department.hod.name}.`,
          timestamp: stamp,
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    toast.success(`Transfer request sent to ${targetDept.name}`);
  };

  const createTask: HodContextValue["createTask"] = (input) => {
    const emp = state.employees.find((e) => e.id === input.assignedEmployeeId);
    if (!emp || emp.departmentId !== state.departmentId) return;
    const stamp = nowStamp();
    const newTask: TaskItem = {
      id: nextId(`TSK-${department.code}`),
      departmentId: state.departmentId,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      assignedEmployeeId: input.assignedEmployeeId,
      ...(input.relatedQueryId ? { relatedQueryId: input.relatedQueryId } : {}),
      priority: input.priority,
      startDate: input.startDate,
      dueDate: input.dueDate,
      status: "Pending",
      progress: 0,
      instructions: input.instructions.trim(),
      ...(input.attachmentName ? { attachmentName: input.attachmentName } : {}),
      checklist: [
        { id: "c1", label: "Review HOD task instructions", done: false },
        { id: "c2", label: "Complete assigned deliverable", done: false },
        { id: "c3", label: "Submit for HOD sign-off", done: false },
      ],
      remarks: [],
      history: [{ id: nextId("h"), action: `Task created and assigned to ${emp.name}`, actor: hodName, timestamp: stamp }],
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      events: [
        {
          id: nextId("ev"),
          departmentId: prev.departmentId,
          title: `New task assigned to ${emp.name}`,
          subtitle: newTask.title,
          timestamp: stamp,
          type: "task",
          targetId: newTask.id,
        },
        ...prev.events,
      ],
      notifications: [
        {
          id: nextId("not"),
          departmentId: prev.departmentId,
          category: "task",
          title: `Task Assigned: ${newTask.title}`,
          description: `Assigned to ${emp.name} (Due ${input.dueDate}).`,
          timestamp: stamp,
          read: true,
          targetType: "task",
          targetId: newTask.id,
        },
        ...prev.notifications,
      ],
    }));
    toast.success(`Task created and assigned to ${emp.name}`);
  };

  const updateTask: HodContextValue["updateTask"] = (taskId, patch, remark) => {
    const stamp = nowStamp();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextProgress =
          patch.status === "Completed" ? 100 : patch.progress !== undefined ? patch.progress : t.progress;
        const nextStatus: TaskStatus =
          patch.status ?? (nextProgress === 100 ? "Completed" : nextProgress > 0 ? "In Progress" : "Pending");
        const nextRemarks = remark?.trim()
          ? [...t.remarks, { id: nextId("rmk"), author: hodName, text: remark.trim(), timestamp: stamp }]
          : t.remarks;
        return {
          ...t,
          ...patch,
          status: nextStatus,
          progress: nextProgress,
          remarks: nextRemarks,
          history: [
            {
              id: nextId("h"),
              action: remark?.trim() ? `Updated task: ${remark.trim()}` : `Updated task (${nextStatus}, ${nextProgress}%)`,
              actor: hodName,
              timestamp: stamp,
            },
            ...t.history,
          ],
        };
      }),
    }));
    toast.success("Task updated");
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.departmentId === prev.departmentId ? { ...n, read: true } : n,
      ),
    }));
    toast.success("All department notifications marked as read");
  };

  const broadcastAnnouncement: HodContextValue["broadcastAnnouncement"] = (title, body, priority) => {
    if (!title.trim() || !body.trim()) return;
    const stamp = nowStamp();
    const item: AnnouncementItem = {
      id: nextId("ann"),
      departmentId: state.departmentId,
      title: title.trim(),
      body: body.trim(),
      priority,
      author: hodName,
      timestamp: stamp,
      readCount: 1,
    };
    setState((prev) => ({
      ...prev,
      announcements: [item, ...prev.announcements],
      events: [
        {
          id: nextId("ev"),
          departmentId: prev.departmentId,
          title: `Department announcement broadcast`,
          subtitle: item.title,
          timestamp: stamp,
          type: "broadcast",
        },
        ...prev.events,
      ],
    }));
    toast.success(`Announcement broadcast to all ${department.shortName} staff`);
  };

  const sendInboxMessage: HodContextValue["sendInboxMessage"] = (conversationId, text, attachmentName) => {
    if (!text.trim()) return;
    const stamp = nowStamp();
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              unreadCount: 0,
              messages: [
                ...c.messages,
                {
                  id: nextId("im"),
                  sender: department.hod.name,
                  isHod: true,
                  text: text.trim(),
                  timestamp: stamp,
                  ...(attachmentName ? { attachmentName } : {}),
                },
              ],
            }
          : c,
      ),
    }));
  };

  const startEmployeeConversation = (employee: Employee): string => {
    const existing = state.conversations.find(
      (c) => c.departmentId === state.departmentId && c.participantName === employee.name,
    );
    if (existing) return existing.id;
    const id = nextId("conv");
    const newConv: InboxConversation = {
      id,
      departmentId: state.departmentId,
      participantName: employee.name,
      participantRole: employee.designation,
      participantInitials: employee.initials,
      unreadCount: 0,
      messages: [],
    };
    setState((prev) => ({ ...prev, conversations: [newConv, ...prev.conversations] }));
    return id;
  };

  const resetDemoData = () => {
    const fresh = createInitialState();
    setState({ ...fresh, authenticated: true, departmentId: state.departmentId });
    toast.success("Demo workspace data reset");
  };

  return (
    <HodContext.Provider
      value={{
        hydrated,
        authenticated: state.authenticated,
        department,
        departmentId: state.departmentId,
        activeTab,
        moreSubView,
        queryFilter,
        taskFilter,
        selectedQueryId,
        selectedEmployeeId,
        selectedTaskId,
        ...scoped,
        login,
        logout,
        switchDepartment,
        setActiveTab,
        setMoreSubView,
        setQueryFilter,
        setTaskFilter,
        openQuery: setSelectedQueryId,
        openEmployee: setSelectedEmployeeId,
        openTask: setSelectedTaskId,
        navigateToFilteredQueries,
        openMoreView,
        assignQuery,
        reassignQuery,
        updateQueryPriorityAndDeadline,
        addQueryMessage,
        updateQueryStatus,
        transferQuery,
        createTask,
        updateTask,
        markNotificationRead,
        markAllNotificationsRead,
        broadcastAnnouncement,
        sendInboxMessage,
        startEmployeeConversation,
        resetDemoData,
      }}
    >
      {children}
    </HodContext.Provider>
  );
}

export function useHod() {
  const ctx = useContext(HodContext);
  if (!ctx) throw new Error("useHod must be used inside HodProvider");
  return ctx;
}