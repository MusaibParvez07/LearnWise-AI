"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Brain,
  Database,
  Download,
  Eye,
  FileDown,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getPersonalizedContent } from "@/data/learning-data";
import {
  activityKey,
  clearSession,
  deleteUserByEmail,
  getAllUsers,
  isAdminUser,
  normalizeActivity,
  type LearnWiseActivity,
  type LearnWiseUser,
  useLearnWiseUser,
} from "@/lib/learnwise-client";

type AdminSection = "dashboard" | "users" | "analytics" | "reports" | "settings";

type AdminUserRow = {
  user: LearnWiseUser;
  activity: LearnWiseActivity;
  progress: number;
  overloadScore: number;
  status: "Active" | "Inactive";
};

type ResetAction = "reset-activity" | "delete-users" | null;
type DashboardMetric = { label: string; value: string | number; icon: LucideIcon };
type ReportAction = { title: string; description: string; action: () => void };

const allFilterValue = "all";

const adminSections: Array<{ id: AdminSection; label: string; icon: typeof LayoutDashboard }> = [
  { id: "dashboard", label: "Admin Dashboard", icon: LayoutDashboard },
  { id: "users", label: "User Management", icon: UsersRound },
  { id: "analytics", label: "Platform Analytics", icon: BarChart3 },
  { id: "reports", label: "Reports / Export", icon: FileDown },
  { id: "settings", label: "Settings", icon: Settings },
];

function formatDate(value?: string) {
  if (!value) return "Not available";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function dayKey(value: string) {
  return new Date(value).toISOString().slice(0, 10);
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function calculateOverloadScore(activity: LearnWiseActivity) {
  const hasActivity =
    activity.savedResources > 0 ||
    activity.openedResources > 0 ||
    activity.completedResources > 0 ||
    activity.completedTasks > 0 ||
    activity.completedTopics > 0 ||
    activity.quizzesAttempted > 0 ||
    activity.searchTimeMinutes > 0 ||
    activity.learningTimeMinutes > 0 ||
    activity.resourceSwitchCount > 0;

  if (!hasActivity) return 0;

  const searchTotal = activity.searchTimeMinutes + activity.learningTimeMinutes;
  const searchRatio = searchTotal > 0 ? activity.searchTimeMinutes / searchTotal : 0;
  const completionRate = activity.totalTasks > 0 ? activity.completedTasks / activity.totalTasks : 0;
  const quizPenalty = activity.quizzesAttempted === 0 ? 0 : Math.max(0, (75 - activity.averageQuizScore) / 75) * 6;
  const score =
    Math.min(22, activity.savedResources * 2.2) +
    Math.min(18, activity.incompleteCourses * 6) +
    searchRatio * 20 +
    Math.min(16, activity.resourceSwitchCount * 3) +
    (1 - Math.min(1, completionRate)) * 18 +
    quizPenalty;

  return Math.round(Math.min(100, Math.max(0, score)));
}

function readUserRow(user: LearnWiseUser): AdminUserRow {
  const content = getPersonalizedContent(user.classLevel, user.goal);
  const activity = normalizeActivity(localStorage.getItem(activityKey(user)), content.planner.length, content.roadmap.length);
  const progress = Math.round((activity.completedTopics / Math.max(activity.totalTopics, 1)) * 100);

  return {
    user,
    activity,
    progress,
    overloadScore: calculateOverloadScore(activity),
    status: user.lastLogin ? "Active" : "Inactive",
  };
}

function csvEscape(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const lines = [headers.map(csvEscape).join(","), ...rows.map((row) => row.map(csvEscape).join(","))];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function mostCommon(values: string[]) {
  const counts = values.reduce<Record<string, number>>((acc, value) => {
    acc[value] = (acc[value] ?? 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "No data";
}

function average(values: number[]) {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
}

function groupRows(rows: AdminUserRow[], valueKey: "progress" | "overloadScore" | "quizzesAttempted" | "completedResources") {
  const grouped = rows.reduce<Record<string, { total: number; count: number }>>((acc, row) => {
    const current = acc[row.user.goal] ?? { total: 0, count: 0 };
    const value = valueKey === "quizzesAttempted" || valueKey === "completedResources" ? row.activity[valueKey] : row[valueKey];
    current.total += value;
    current.count += 1;
    acc[row.user.goal] = current;
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([label, value]) => ({ label, value: Math.round(value.total / Math.max(value.count, 1)) }))
    .sort((a, b) => b.value - a.value);
}

function countRows(rows: AdminUserRow[], field: "classLevel" | "goal" | "status") {
  const grouped = rows.reduce<Record<string, number>>((acc, row) => {
    const key = field === "status" ? row.status : row.user[field];
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(grouped)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

function removeLearningDataForEmail(email: string) {
  Object.keys(localStorage).forEach((key) => {
    if (
      key === `learnwise_activity_${email}` ||
      key === `learnwise_planner_${email}` ||
      key === `learnwise_quiz_${email}` ||
      key === `learnwise_analytics_${email}` ||
      key.startsWith(`learnwise_roadmap_${email}`) ||
      key.startsWith(`learnwise_resource_center_${email}`) ||
      key.startsWith(`learnwise_resources_${email}`)
    ) {
      localStorage.removeItem(key);
    }
  });
}

function DataList({ title, items, suffix = "" }: { title: string; items: Array<{ label: string; value: number }>; suffix?: string }) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.length ? (
          items.map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{item.label}</span>
                <span className="font-medium">{item.value}{suffix}</span>
              </div>
              <Progress value={(item.value / max) * 100} />
            </div>
          ))
        ) : (
          <p className="rounded-md border p-4 text-sm text-muted-foreground">Platform analytics will appear as users start using LearnWise.</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { user, ready } = useLearnWiseUser();
  const [activeSection, setActiveSection] = useState<AdminSection>("dashboard");
  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState(allFilterValue);
  const [goalFilter, setGoalFilter] = useState(allFilterValue);
  const [selectedRow, setSelectedRow] = useState<AdminUserRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<AdminUserRow | null>(null);
  const [resetAction, setResetAction] = useState<ResetAction>(null);

  const admin = isAdminUser(user);

  function refreshRows() {
    setRows(getAllUsers().map(readUserRow));
  }

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!admin) {
      const redirect = window.setTimeout(() => router.replace("/dashboard"), 1400);
      return () => window.clearTimeout(redirect);
    }
    queueMicrotask(refreshRows);
  }, [admin, ready, router, user]);

  const studentRows = useMemo(() => rows.filter((row) => row.user.role !== "admin"), [rows]);
  const classOptions = useMemo(() => [...new Set(rows.map((row) => row.user.classLevel))].sort(), [rows]);
  const goalOptions = useMemo(() => [...new Set(rows.map((row) => row.user.goal))].sort(), [rows]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch = !query || row.user.name.toLowerCase().includes(query) || row.user.email.toLowerCase().includes(query);
      const matchesClass = classFilter === allFilterValue || row.user.classLevel === classFilter;
      const matchesGoal = goalFilter === allFilterValue || row.user.goal === goalFilter;
      return matchesSearch && matchesClass && matchesGoal;
    });
  }, [classFilter, goalFilter, rows, search]);

  const overview = {
    totalUsers: rows.length,
    activeUsers: rows.filter((row) => row.status === "Active").length,
    newUsersToday: rows.filter((row) => dayKey(row.user.createdAt) === todayKey()).length,
    mostSelectedClass: mostCommon(studentRows.map((row) => row.user.classLevel)),
    mostSelectedGoal: mostCommon(studentRows.map((row) => row.user.goal)),
    averageProgress: average(studentRows.map((row) => row.progress)),
    averageOverload: average(studentRows.map((row) => row.overloadScore)),
    totalQuizAttempts: studentRows.reduce((sum, row) => sum + row.activity.quizzesAttempted, 0),
    totalResourcesCompleted: studentRows.reduce((sum, row) => sum + row.activity.completedResources, 0),
  };
  const dashboardMetrics: DashboardMetric[] = [
    { label: "Total Registered Users", value: overview.totalUsers, icon: UsersRound },
    { label: "Active Users", value: overview.activeUsers, icon: ShieldCheck },
    { label: "New Users Today", value: overview.newUsersToday, icon: Activity },
    { label: "Most Selected Class Level", value: overview.mostSelectedClass, icon: Database },
    { label: "Most Selected Goal", value: overview.mostSelectedGoal, icon: Activity },
    { label: "Average User Progress", value: `${overview.averageProgress}%`, icon: BarChart3 },
    { label: "Average Overload Score", value: overview.averageOverload, icon: Activity },
    { label: "Total Quiz Attempts", value: overview.totalQuizAttempts, icon: Database },
    { label: "Total Resources Completed", value: overview.totalResourcesCompleted, icon: Download },
  ];

  const analytics = {
    usersByClass: countRows(studentRows, "classLevel"),
    usersByGoal: countRows(studentRows, "goal"),
    activeVsInactive: countRows(studentRows, "status"),
    progressByGoal: groupRows(studentRows, "progress"),
    overloadByGoal: groupRows(studentRows, "overloadScore"),
    quizByGoal: groupRows(studentRows, "quizzesAttempted"),
    resourcesByGoal: groupRows(studentRows, "completedResources"),
  };

  function exportUsersCsv() {
    downloadCsv(
      "learnwise-users.csv",
      ["Name", "Email", "Class Level", "Goal", "Role", "Registration Date", "Last Login", "Progress %", "Overload Score"],
      filteredRows.map((row) => [
        row.user.name,
        row.user.email,
        row.user.classLevel,
        row.user.goal,
        row.user.role,
        row.user.createdAt,
        row.user.lastLogin ?? "",
        `${row.progress}%`,
        row.overloadScore,
      ]),
    );
  }

  function exportProgressCsv() {
    downloadCsv(
      "learnwise-progress-report.csv",
      ["Name", "Email", "Class Level", "Goal", "Progress %", "Completed Topics", "Completed Tasks", "Completed Resources"],
      rows.map((row) => [
        row.user.name,
        row.user.email,
        row.user.classLevel,
        row.user.goal,
        `${row.progress}%`,
        row.activity.completedTopics,
        row.activity.completedTasks,
        row.activity.completedResources,
      ]),
    );
  }

  function exportOverloadCsv() {
    downloadCsv(
      "learnwise-overload-report.csv",
      ["Name", "Email", "Goal", "Overload Score", "Saved Resources", "Resource Switches", "Search Minutes", "Learning Minutes"],
      rows.map((row) => [
        row.user.name,
        row.user.email,
        row.user.goal,
        row.overloadScore,
        row.activity.savedResources,
        row.activity.resourceSwitchCount,
        row.activity.searchTimeMinutes,
        row.activity.learningTimeMinutes,
      ]),
    );
  }

  function exportQuizCsv() {
    downloadCsv(
      "learnwise-quiz-report.csv",
      ["Name", "Email", "Class Level", "Goal", "Quiz Attempts", "Average Quiz Score", "Last Quiz Score", "Weak Area"],
      rows.map((row) => [
        row.user.name,
        row.user.email,
        row.user.classLevel,
        row.user.goal,
        row.activity.quizzesAttempted,
        `${row.activity.averageQuizScore}%`,
        `${row.activity.lastQuizScore}%`,
        row.activity.weakArea || "",
      ]),
    );
  }
  const reportActions: ReportAction[] = [
    { title: "Export Users CSV", description: "Account records and access status.", action: exportUsersCsv },
    { title: "Export Progress Report CSV", description: "Progress, tasks, topics, and resources.", action: exportProgressCsv },
    { title: "Export Overload Report CSV", description: "Overload score and resource behavior.", action: exportOverloadCsv },
    { title: "Export Quiz Report CSV", description: "Quiz attempts, scores, and weak areas.", action: exportQuizCsv },
  ];

  function confirmDeleteUser() {
    if (!deleteRow || deleteRow.user.email === user?.email) return;
    deleteUserByEmail(deleteRow.user.email);
    refreshRows();
    setDeleteRow(null);
    setSelectedRow(null);
  }

  function confirmResetAction() {
    if (resetAction === "reset-activity") {
      rows.forEach((row) => removeLearningDataForEmail(row.user.email));
      refreshRows();
    }

    if (resetAction === "delete-users") {
      rows.filter((row) => row.user.role !== "admin").forEach((row) => deleteUserByEmail(row.user.email));
      refreshRows();
    }

    setResetAction(null);
  }

  if (!ready) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-slate-100">
        <Card className="max-w-md border-slate-800 bg-slate-900 text-slate-100">
          <CardContent className="py-8 text-sm text-slate-300">Loading admin data...</CardContent>
        </Card>
      </main>
    );
  }

  if (!admin) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-white">
        <Card className="max-w-md border-amber-400/30 bg-slate-900 text-white">
          <CardHeader>
            <CardTitle>Access denied. Admins only.</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-slate-300">Redirecting you back to the dashboard.</CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-800 bg-slate-950 p-4 lg:block">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-md bg-emerald-500 text-slate-950">
            <Brain className="size-5" />
          </div>
          <div>
            <p className="font-semibold">LearnWise AI</p>
            <p className="text-xs text-slate-400">Admin Control Center</p>
          </div>
        </Link>
        <nav className="space-y-1">
          {adminSections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition ${
                activeSection === section.id ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:bg-slate-900 hover:text-white"
              }`}
            >
              <section.icon className="size-4" />
              {section.label}
            </button>
          ))}
        </nav>
      </aside>

      <section className="lg:pl-64">
        <header className="sticky top-0 z-20 flex min-h-16 flex-col gap-3 border-b border-slate-800 bg-slate-950/95 px-4 py-3 backdrop-blur md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-emerald-400">Admin Portal</p>
            <h1 className="text-xl font-semibold">Platform management panel</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="border-slate-700 bg-slate-900 text-slate-200">
              {user?.email}
            </Badge>
            <Button
              variant="outline"
              className="border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800"
              onClick={() => {
                clearSession();
                router.replace("/login");
              }}
            >
              <LogOut className="size-4" />
              Logout
            </Button>
          </div>
        </header>

        <div className="border-b border-slate-800 px-4 py-3 lg:hidden">
          <div className="grid gap-2 sm:grid-cols-2">
            {adminSections.map((section) => (
              <Button
                key={section.id}
                variant={activeSection === section.id ? "default" : "outline"}
                onClick={() => setActiveSection(section.id)}
                className={activeSection === section.id ? "" : "border-slate-700 bg-slate-900 text-slate-100"}
              >
                <section.icon className="size-4" />
                {section.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">
          {activeSection === "dashboard" && (
            <>
              <div>
                <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
                <p className="mt-1 text-sm text-slate-400">Real-time platform analytics from registered users and learning activity.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {dashboardMetrics.map((metric) => (
                  <Card key={metric.label} className="border-slate-800 bg-slate-900 text-slate-100">
                    <CardContent className="flex items-center justify-between gap-4 p-5">
                      <div>
                        <p className="text-sm text-slate-400">{metric.label}</p>
                        <p className="mt-2 text-2xl font-semibold">{metric.value}</p>
                      </div>
                      <div className="grid size-10 place-items-center rounded-md bg-emerald-500/15 text-emerald-300">
                        <metric.icon className="size-5" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {activeSection === "users" && (
            <UserManagement
              rows={rows}
              filteredRows={filteredRows}
              search={search}
              setSearch={setSearch}
              classFilter={classFilter}
              setClassFilter={setClassFilter}
              goalFilter={goalFilter}
              setGoalFilter={setGoalFilter}
              classOptions={classOptions}
              goalOptions={goalOptions}
              currentEmail={user?.email}
              onView={setSelectedRow}
              onDelete={setDeleteRow}
            />
          )}

          {activeSection === "analytics" && (
            <>
              <div>
                <h2 className="text-2xl font-semibold">Platform Analytics</h2>
                <p className="mt-1 text-sm text-slate-400">Aggregated user behavior, progress, overload, quiz, and resource signals.</p>
              </div>
              {studentRows.length ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  <DataList title="Users by Class Level" items={analytics.usersByClass} />
                  <DataList title="Users by Goal" items={analytics.usersByGoal} />
                  <DataList title="Active vs Inactive Users" items={analytics.activeVsInactive} />
                  <DataList title="Average Progress by Goal" items={analytics.progressByGoal} suffix="%" />
                  <DataList title="Average Overload Score by Goal" items={analytics.overloadByGoal} />
                  <DataList title="Quiz Attempts by Goal" items={analytics.quizByGoal} />
                  <DataList title="Resource Completion by Goal" items={analytics.resourcesByGoal} />
                </div>
              ) : (
                <Card className="border-slate-800 bg-slate-900 text-slate-100">
                  <CardContent className="py-10 text-sm text-slate-400">Platform analytics will appear as users start using LearnWise.</CardContent>
                </Card>
              )}
            </>
          )}

          {activeSection === "reports" && (
            <>
              <div>
                <h2 className="text-2xl font-semibold">Reports / Export</h2>
                <p className="mt-1 text-sm text-slate-400">Download CSV reports for administrative review. Passwords are never exported.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {reportActions.map((report) => (
                  <Card key={report.title} className="border-slate-800 bg-slate-900 text-slate-100">
                    <CardHeader>
                      <CardTitle className="text-base">{report.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-slate-400">{report.description}</p>
                      <Button onClick={report.action} className="w-full">
                        <Download className="size-4" />
                        Download
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {activeSection === "settings" && (
            <>
              <div>
                <h2 className="text-2xl font-semibold">Settings</h2>
                <p className="mt-1 text-sm text-slate-400">Admin profile, platform name, and controlled data reset tools.</p>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <Card className="border-slate-800 bg-slate-900 text-slate-100">
                  <CardHeader>
                    <CardTitle>Admin Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-3 text-sm">
                    <InfoRow label="Name" value={user?.name ?? "Admin"} />
                    <InfoRow label="Email" value={user?.email ?? "Not available"} />
                    <InfoRow label="Role" value={user?.role ?? "admin"} />
                    <InfoRow label="Platform Name" value="LearnWise AI" />
                  </CardContent>
                </Card>
                <Card className="border-slate-800 bg-slate-900 text-slate-100">
                  <CardHeader>
                    <CardTitle>Data Reset Tools</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full border-slate-700 bg-slate-950 text-slate-100" onClick={() => setResetAction("reset-activity")}>
                      Reset All Learning Activity
                    </Button>
                    <Button variant="destructive" className="w-full" onClick={() => setResetAction("delete-users")}>
                      Delete All Non-Admin Users
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </div>
      </section>

      <UserDetailsDialog row={selectedRow} onClose={() => setSelectedRow(null)} />

      <Dialog open={Boolean(deleteRow)} onOpenChange={(open) => !open && setDeleteRow(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete user account</DialogTitle>
            <DialogDescription>Are you sure you want to delete this user? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteRow(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDeleteUser}>Delete User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(resetAction)} onOpenChange={(open) => !open && setResetAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{resetAction === "delete-users" ? "Delete all non-admin users?" : "Reset all learning activity?"}</DialogTitle>
            <DialogDescription>
              {resetAction === "delete-users"
                ? "This removes every student account and all related local learning data. Current admin accounts are preserved."
                : "This removes learning activity, progress, resource, quiz, planner, and analytics data while preserving user accounts."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetAction(null)}>Cancel</Button>
            <Button variant={resetAction === "delete-users" ? "destructive" : "default"} onClick={confirmResetAction}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function InfoRow({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md border border-slate-800 p-3">
      <span className="text-slate-400">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function UserManagement({
  rows,
  filteredRows,
  search,
  setSearch,
  classFilter,
  setClassFilter,
  goalFilter,
  setGoalFilter,
  classOptions,
  goalOptions,
  currentEmail,
  onView,
  onDelete,
}: {
  rows: AdminUserRow[];
  filteredRows: AdminUserRow[];
  search: string;
  setSearch: (value: string) => void;
  classFilter: string;
  setClassFilter: (value: string) => void;
  goalFilter: string;
  setGoalFilter: (value: string) => void;
  classOptions: string[];
  goalOptions: string[];
  currentEmail?: string;
  onView: (row: AdminUserRow) => void;
  onDelete: (row: AdminUserRow) => void;
}) {
  return (
    <>
      <div>
        <h2 className="text-2xl font-semibold">User Management</h2>
        <p className="mt-1 text-sm text-slate-400">Search, filter, inspect, and manage registered users.</p>
      </div>
      <Card className="border-slate-800 bg-slate-900 text-slate-100">
        <CardContent className="space-y-4 p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or email" className="border-slate-700 bg-slate-950 pl-9 text-slate-100" />
            </div>
            <Select value={classFilter} onValueChange={(value) => setClassFilter(value ?? allFilterValue)}>
              <SelectTrigger className="border-slate-700 bg-slate-950 text-slate-100"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={allFilterValue}>All class levels</SelectItem>
                {classOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={goalFilter} onValueChange={(value) => setGoalFilter(value ?? allFilterValue)}>
              <SelectTrigger className="border-slate-700 bg-slate-950 text-slate-100"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={allFilterValue}>All goals</SelectItem>
                {goalOptions.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {rows.length === 0 ? (
            <div className="rounded-md border border-slate-800 p-8 text-center text-sm text-slate-400">No users have registered yet.</div>
          ) : filteredRows.length === 0 ? (
            <div className="rounded-md border border-slate-800 p-8 text-center text-sm text-slate-400">No users match the selected filters.</div>
          ) : (
            <div className="overflow-x-auto rounded-md border border-slate-800">
              <table className="w-full min-w-[1120px] text-left text-sm">
                <thead className="bg-slate-950 text-xs uppercase text-slate-400">
                  <tr>
                    {["Name", "Email", "Class / Level", "Goal", "Role", "Registered On", "Last Login", "Status", "Progress %", "Overload Score", "Actions"].map((heading) => (
                      <th key={heading} className="px-4 py-3">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row.user.email} className="border-t border-slate-800">
                      <td className="px-4 py-3 font-medium">{row.user.name}</td>
                      <td className="px-4 py-3 text-slate-300">{row.user.email}</td>
                      <td className="px-4 py-3">{row.user.classLevel}</td>
                      <td className="px-4 py-3">{row.user.goal}</td>
                      <td className="px-4 py-3"><Badge>{row.user.role}</Badge></td>
                      <td className="px-4 py-3">{formatDate(row.user.createdAt)}</td>
                      <td className="px-4 py-3">{formatDate(row.user.lastLogin)}</td>
                      <td className="px-4 py-3"><Badge variant={row.status === "Active" ? "default" : "secondary"}>{row.status}</Badge></td>
                      <td className="px-4 py-3">{row.progress}%</td>
                      <td className="px-4 py-3">{row.overloadScore}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="border-slate-700 bg-slate-950 text-slate-100" onClick={() => onView(row)}>
                            <Eye className="size-4" />
                            View Details
                          </Button>
                          <Button size="sm" variant="destructive" disabled={row.user.email === currentEmail} onClick={() => onDelete(row)}>
                            <Trash2 className="size-4" />
                            Delete User
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

function UserDetailsDialog({ row, onClose }: { row: AdminUserRow | null; onClose: () => void }) {
  return (
    <Dialog open={Boolean(row)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
          <DialogDescription>Administrative account and activity summary. Passwords are not displayed.</DialogDescription>
        </DialogHeader>
        {row ? (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Name", row.user.name],
                ["Email", row.user.email],
                ["Class Level", row.user.classLevel],
                ["Goal", row.user.goal],
                ["Role", row.user.role],
                ["Registration Date", formatDate(row.user.createdAt)],
                ["Last Login", formatDate(row.user.lastLogin)],
                ["Account Status", row.status],
                ["Roadmap Progress %", `${row.progress}%`],
                ["Completed Tasks", row.activity.completedTasks],
                ["Completed Resources", row.activity.completedResources],
                ["Quizzes Attempted", row.activity.quizzesAttempted],
                ["Average Quiz Score", `${row.activity.averageQuizScore}%`],
                ["Overload Score", row.overloadScore],
              ].map(([label, value]) => (
                <div key={label} className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-1 font-medium">{value}</p>
                </div>
              ))}
            </div>
            <div className="rounded-md border p-3">
              <p className="text-sm font-medium">Recent Activity</p>
              {row.activity.recentActivity.length ? (
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  {row.activity.recentActivity.slice(0, 6).map((activity) => (
                    <li key={activity} className="rounded-md bg-muted/35 p-2">{activity}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">No activity yet.</p>
              )}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
