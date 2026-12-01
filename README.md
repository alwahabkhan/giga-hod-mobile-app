# Query Team Compass

Build a premium, modern, fully interactive Head of Department (HOD) Mobile Application for the Giga Group Centralized Client Management & Transparency System based on the attached specification "Giga Group – HOD Mobile Application UI UX (pasted).md".

Locked:
- Mobile-first smartphone experience (styled specifically for iOS and Android mobile viewport, max-w-[430px] centered mobile shell on desktop preview with native mobile feel, status bar styling, safe areas, smooth transitions, mobile sheets/drawers, no desktop tables or horizontal scroll).
- Fixed bottom navigation bar with 5 primary sections:
  1. Home (Department operational overview, stats, workload overview, attention required, recent activity, quick actions)
  2. Queries (Department query pipeline: tabs for All, Unassigned, In Progress, Escalated, Overdue, Resolved; search, filters, query cards, quick assign/reassign)
  3. Team (Department employee roster, workload status gauges, active queries/tasks per employee, detailed employee view with performance & active tickets)
  4. Tasks (Department task management: tabs for All, Pending, In Progress, Completed; task cards, create task sheet, status & progress updates)
  5. More (Department performance analytics with KPI charts, department transfer history, notifications hub, team announcements/inbox, HOD profile, department switcher, and settings)
- Global App Header: Giga Group branding with department badge (e.g., "Finance Department - HOD Workspace"), active HOD profile avatar, department switcher quick toggle, and unread notification bell.
- Brand colors: Primary Navy `#102A43`, Dark Navy `#0B1F33`, Teal `#16B8A6`, Background `#F5F8FA`, White `#FFFFFF`, Primary Text `#243B53`, Secondary Text `#829AB1`, with Soft Green/Orange/Red for status & priorities.
- Multi-Department Architecture: Support all 5 departments (Finance, Recovery, Customer Care, Sales, Records) with rich realistic seed data for Finance as the default demo, and a quick department switcher in the header/settings so the evaluator can switch between departments and see department-scoped data, employees, queries, and tasks immediately update.
- Complete Interactive Functionality (12 core screens & workflows):
  1. Splash & Auth: Clean branded splash screen with instant demo login for HOD (with quick department selector).
  2. Home Dashboard: Quick metric cards (Total Queries, Unassigned, Pending, Escalated, Overdue) that filter queries on tap; Employee workload glance; Attention Required carousel/cards (urgent escalations & overdue tickets); Quick action buttons (Assign Queries, Create Task, Broadcast Note).
  3. Query Supervision & List: Comprehensive filter chips, search by ID/client/topic, priority & status indicators, SLA timers, and one-tap bottom sheet for assigning or reassigning an employee.
  4. Query Detail Screen: Full query metadata, client profile card with property/account context, expandable conversation thread between client and employee, supervisor audit timeline, and supervisor action bar (Assign/Reassign, Change Priority/Deadline, Add Internal Note, Transfer to Department, Resolve/Close).
  5. Inter-Department Transfer & Escalation: Transfer modal with target department selection, transfer reason, and mandatory handover notes.
  6. Team & Employee Supervision: Workload monitoring (e.g. Low, Balanced, High, Overloaded), employee detail view with current active queries and tasks, performance score, and reassign shortcuts.
  7. Task Management: Create task modal (title, description, assignee, priority, due date, category), task cards with checklist or progress bar, and status toggle.
  8. Department Performance & Analytics: Resolution rate, average response time, query volume by category chart, employee performance ranking.
  9. Notifications Center: Filterable alerts (Escalations, Overdue, Assignments, Client Updates) with mark-as-read and direct link to query/task.
  10. Internal Team Communication: Department bulletin board / team announcements where HOD can broadcast instructions to all department staff.
- Realistic mock data and reactive state management: All actions (assigning, reassigning, changing status, creating tasks, adding internal notes, broadcasting messages, marking notifications read) immediately update global reactive state, counter badges, and employee workload metrics.

Open:
- State persistence using local storage or in-memory React state context so state survives navigation.
- Smooth animations and bottom sheet interactions using Radix / Tailwind / Framer Motion / Lucide icons.
- Realistic mock datasets for all 5 departments with authentic Giga Group real estate and financial queries (e.g. Goldcrest Bay, Giga Mall, installment schedules, NOC processing, title deeds).

Build a real working app, not a clickable prototype; the attached specification document shows layout, content, requirements, and look. Before building, walk through each flow as an HOD would and ensure every button, modal, filter, and management control works cleanly and responsively.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://query-team-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f943ec52-6f4a-4fd4-a61b-5115597ad1fb).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
