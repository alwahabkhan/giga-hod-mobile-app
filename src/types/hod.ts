export type DepartmentId = "finance" | "recovery" | "customer_care" | "sales" | "records" | "legal";

export type PriorityLevel = "Low" | "Normal" | "High" | "Urgent";

export type QueryStatus =
  | "New"
  | "Assigned"
  | "In Progress"
  | "Waiting for Information"
  | "Under Review"
  | "Escalated"
  | "Resolved";

export type QueryFilterTab =
  | "All"
  | "Unassigned"
  | "Assigned"
  | "In Progress"
  | "Waiting for Information"
  | "Under Review"
  | "Escalated"
  | "Overdue"
  | "Resolved";

export type TaskStatus = "Pending" | "In Progress" | "Completed";
export type TaskFilterTab = "All" | "Pending" | "In Progress" | "Completed" | "Overdue";

export type WorkloadLevel = "Low" | "Balanced" | "High" | "Overloaded";

export type TransferStatus =
  | "Pending Approval"
  | "Transfer Requested"
  | "Accepted"
  | "Rejected"
  | "Completed";

export type NotificationCategory = "query" | "task" | "team";

export type MainTab = "home" | "queries" | "team" | "tasks" | "more";

export type MoreSubView =
  | "hub"
  | "performance"
  | "transfers"
  | "notifications"
  | "communication"
  | "profile"
  | "settings";

export interface DepartmentResponsibility {
  title: string;
  detail: string;
}

export interface DepartmentInfo {
  id: DepartmentId;
  name: string;
  shortName: string;
  code: string;
  hod: HODProfile;
  responsibilities?: DepartmentResponsibility[];
}

export interface HODProfile {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  employeeId: string;
  designation: string;
  departmentId: DepartmentId;
  email: string;
  phone: string;
  status: "Active";
}

export interface Employee {
  id: string;
  employeeId: string;
  departmentId: DepartmentId;
  name: string;
  initials: string;
  designation: string;
  email: string;
  phone: string;
  active: boolean;
  resolvedCount: number;
  avgResolutionHours: number;
  performanceScore: number;
}

export interface QueryMessage {
  id: string;
  channel: "client" | "internal";
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
}

export interface QueryActivity {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  detail?: string;
}

export interface QueryItem {
  id: string;
  departmentId: DepartmentId;
  subject: string;
  description: string;
  category: string;
  clientName: string;
  clientRef: string;
  project: string;
  accountRef: string;
  clientPhone: string;
  assignedEmployeeId: string | null;
  assignedDate: string | null;
  priority: PriorityLevel;
  status: QueryStatus;
  receivedDate: string;
  dueDate: string;
  slaLabel: string;
  escalationReason?: string;
  messages: QueryMessage[];
  activities: QueryActivity[];
}

export interface TaskChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  departmentId: DepartmentId;
  title: string;
  description: string;
  category: string;
  assignedEmployeeId: string;
  relatedQueryId?: string;
  priority: PriorityLevel;
  startDate: string;
  dueDate: string;
  status: TaskStatus;
  progress: number;
  instructions: string;
  attachmentName?: string;
  checklist: TaskChecklistItem[];
  remarks: { id: string; author: string; text: string; timestamp: string }[];
  history: { id: string; action: string; actor: string; timestamp: string }[];
}

export interface TransferRecord {
  id: string;
  queryId: string;
  querySubject: string;
  fromDepartmentId: DepartmentId;
  toDepartmentId: DepartmentId;
  reason: string;
  handoverNotes: string;
  attachmentName?: string;
  status: TransferStatus;
  requestedBy: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  departmentId: DepartmentId;
  category: NotificationCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  targetType?: "query" | "task" | "employee";
  targetId?: string;
}

export interface AnnouncementItem {
  id: string;
  departmentId: DepartmentId;
  title: string;
  body: string;
  priority: "Standard" | "Important";
  author: string;
  timestamp: string;
  readCount: number;
}

export interface InboxMessage {
  id: string;
  sender: string;
  isHod: boolean;
  text: string;
  timestamp: string;
  attachmentName?: string;
}

export interface InboxConversation {
  id: string;
  departmentId: DepartmentId;
  participantName: string;
  participantRole: string;
  participantInitials: string;
  isCrossDepartment?: boolean;
  relatedRef?: string;
  unreadCount: number;
  messages: InboxMessage[];
}

export interface DepartmentEvent {
  id: string;
  departmentId: DepartmentId;
  title: string;
  subtitle: string;
  timestamp: string;
  type: "query" | "task" | "escalation" | "transfer" | "broadcast";
  targetId?: string;
}