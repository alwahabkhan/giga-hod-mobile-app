import { ArrowLeft, Award, CheckCircle2, Clock, TrendingUp } from "lucide-react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useHod } from "@/context/HodContext";
import { computeEmployeeWorkload, getDepartmentQueryStats, getDepartmentTaskStats } from "@/lib/hod-metrics";

const CHART_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

export function PerformanceView({ onBack }: { onBack: () => void }) {
  const { department, employees, queries, tasks } = useHod();
  const qStats = getDepartmentQueryStats(queries);
  const tStats = getDepartmentTaskStats(tasks);
  const resolutionRate = qStats.total > 0 ? Math.round((qStats.resolved / qStats.total) * 100) : 0;
  const avgHours =
    employees.length > 0
      ? (employees.reduce((acc, e) => acc + e.avgResolutionHours, 0) / employees.length).toFixed(1)
      : "0.0";

  const statusData = [
    { name: "In Progress", value: qStats.inProgress },
    { name: "Pending", value: qStats.pending },
    { name: "Escalated", value: qStats.escalated },
    { name: "Resolved", value: qStats.resolved },
  ].filter((d) => d.value > 0);

  const weeklyData = [
    { day: "Mon", received: 5, resolved: 4 },
    { day: "Tue", received: 7, resolved: 6 },
    { day: "Wed", received: 6, resolved: 5 },
    { day: "Thu", received: 8, resolved: 7 },
    { day: "Fri", received: 4, resolved: 5 },
  ];

  const rankedEmployees = employees
    .map((emp) => computeEmployeeWorkload(emp, queries, tasks))
    .sort((a, b) => b.employee.performanceScore - a.employee.performanceScore);

  const workloadChartData = rankedEmployees.map((w) => ({
    name: w.employee.name.split(" ")[0] ?? w.employee.name,
    active: w.assignedQueries + w.activeTasks,
    resolved: w.employee.resolvedCount,
  }));

  return (
    <div className="space-y-4 px-5 py-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to More
      </button>

      <div>
        <h1 className="text-base font-bold text-foreground">{department.shortName} Performance</h1>
        <p className="text-xs text-muted-foreground">Department-scoped KPIs &amp; sample operational analytics</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="mobile-card p-3.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5 text-teal" /> Resolution Rate
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">{resolutionRate}%</p>
          <p className="text-[10px] text-muted-foreground">
            {qStats.resolved} of {qStats.total} queries resolved
          </p>
        </div>
        <div className="mobile-card p-3.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-info" /> Avg Resolution
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">{avgHours}h</p>
          <p className="text-[10px] text-muted-foreground">Target SLA: 12.0h</p>
        </div>
        <div className="mobile-card p-3.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" /> Tasks Completed
          </p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {tStats.completed}/{tStats.total}
          </p>
          <p className="text-[10px] text-muted-foreground">{tStats.overdue} overdue tasks</p>
        </div>
        <div className="mobile-card p-3.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
            <Award className="h-3.5 w-3.5 text-warning" /> Escalated / Overdue
          </p>
          <p className="mt-1 text-2xl font-bold text-destructive">
            {qStats.escalated} / {qStats.overdue}
          </p>
          <p className="text-[10px] text-muted-foreground">Active attention items</p>
        </div>
      </div>

      {/* Weekly Received vs Resolved */}
      <section className="mobile-card p-4">
        <h2 className="mb-3 text-xs font-bold text-foreground">Weekly Received vs Resolved</h2>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10 }} />
              <Bar dataKey="received" name="Received" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="resolved" name="Resolved" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Status Distribution */}
      <section className="mobile-card p-4">
        <h2 className="mb-2 text-xs font-bold text-foreground">Query Status Distribution</h2>
        <div className="flex items-center gap-3">
          <div className="h-36 w-36 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={32} outerRadius={58} paddingAngle={3}>
                  {statusData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-1.5 text-xs">
            {statusData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                  {item.name}
                </span>
                <span className="font-bold text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Employee Workload Chart */}
      <section className="mobile-card p-4">
        <h2 className="mb-3 text-xs font-bold text-foreground">Employee Active Workload Comparison</h2>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={workloadChartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10 }} />
              <Bar dataKey="active" name="Active Q+T" fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Ranked Employee Performance */}
      <section className="mobile-card p-4">
        <h2 className="mb-3 text-xs font-bold text-foreground">Employee Performance Ranking</h2>
        <div className="space-y-2.5">
          {rankedEmployees.map((w, idx) => (
            <div key={w.employee.id} className="flex items-center justify-between rounded-xl bg-muted/50 p-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                  {idx + 1}
                </span>
                <div>
                  <p className="font-bold text-foreground">{w.employee.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {w.employee.resolvedCount} resolved • {w.assignedQueries} active • {w.employee.avgResolutionHours}h avg
                  </p>
                </div>
              </div>
              <span className="rounded-lg bg-teal-soft px-2 py-1 text-xs font-bold text-teal">
                {w.employee.performanceScore}%
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}