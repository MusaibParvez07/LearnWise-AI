"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookMarked,
  BookOpenCheck,
  BrainCircuit,
  ClipboardCheck,
  Compass,
  Gauge,
  GraduationCap,
  Library,
  ListChecks,
  Presentation,
  Repeat2,
  Target,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { activityKey, normalizeActivity, resetLearningActivity, useLearnWiseUser, type LearnWiseActivity } from "@/lib/learnwise-client";
import { cn } from "@/lib/utils";

type DashboardTask = {
  id: string;
  title: string;
  minutes: number;
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  if (hour >= 17 && hour < 21) return "Good Evening";
  return "Good Night";
}

function makeTasks(goal: string, roadmapTitles: string[]): DashboardTask[] {
  const first = roadmapTitles[0] ?? goal;
  const second = roadmapTitles[1] ?? "practice";

  if (goal === "Data Structures and Algorithms") {
    return [
      { id: "watch-arrays", title: "Watch Arrays Fundamentals", minutes: 20 },
      { id: "solve-arrays", title: "Solve 5 Array Problems", minutes: 35 },
      { id: "arrays-quiz", title: "Take Arrays Quiz", minutes: 12 },
      { id: "arrays-review", title: "Review Arrays mistakes", minutes: 8 },
    ];
  }

  if (goal === "Web Development") {
    return [
      { id: "js-basics", title: "Review JavaScript basics", minutes: 20 },
      { id: "dom-task", title: "Build one DOM interaction", minutes: 30 },
      { id: "react-ready", title: "List concepts needed before React", minutes: 10 },
      { id: "web-review", title: "Review one build blocker", minutes: 8 },
    ];
  }

  if (goal === "Mathematics") {
    return [
      { id: "algebra-review", title: "Focus on Algebra concepts", minutes: 20 },
      { id: "practice-ten", title: "Complete 10 practice questions", minutes: 35 },
      { id: "formula-check", title: "Revise formula mistakes", minutes: 12 },
      { id: "math-review", title: "Review solved mistakes", minutes: 8 },
    ];
  }

  if (goal === "Programming Languages") {
    return [
      { id: "programming-fundamentals", title: "Review programming fundamentals", minutes: 18 },
      { id: "c-loops", title: "Write C programs for loops and arrays", minutes: 35 },
      { id: "syntax-compare", title: "Compare C++, Java, and Python syntax", minutes: 20 },
      { id: "logic-problems", title: "Solve five logic-building problems", minutes: 20 },
    ];
  }

  return [
    { id: "concept-video", title: `Watch ${first} essentials`, minutes: 18 },
    { id: "focused-practice", title: `Practice ${second}`, minutes: 30 },
    { id: "quick-check", title: `Take ${goal} quick quiz`, minutes: 12 },
    { id: "review", title: `Review ${goal} mistakes`, minutes: 8 },
  ];
}

function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function addRecent(activity: LearnWiseActivity, label: string): LearnWiseActivity {
  return {
    ...activity,
    recentActivity: [label, ...activity.recentActivity.filter((item) => item !== label)].slice(0, 6),
  };
}

function recommendationFor(goal: string) {
  const recommendations: Record<string, string> = {
    Mathematics: "Focus on Algebra today and complete 10 practice questions.",
    "Data Structures and Algorithms": "Complete Arrays before moving to Linked List to avoid concept gaps.",
    "Web Development": "Finish JavaScript basics before starting React.",
    "Programming Languages": "Practice the same loop problem in C first, then compare the syntax in C++, Java, and Python.",
    DBMS: "Practice SQL joins with one schema before moving to normalization.",
    Physics: "Review Motion numericals before starting Laws of Motion.",
    Chemistry: "Revise Atomic Structure before attempting Chemical Bonding questions.",
    "Placement Preparation": "Complete one DSA basics sprint before opening a new interview sheet.",
  };

  return recommendations[goal] ?? `Stay with ${goal} today and finish one focused practice task before saving new resources.`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, content } = useLearnWiseUser();
  const firstName = user?.name.split(" ")[0] ?? "Student";
  const tasks = useMemo(() => makeTasks(user?.goal ?? "Placement Preparation", content.roadmap.map((item) => item.title)), [content.roadmap, user?.goal]);
  const [activity, setActivity] = useState<LearnWiseActivity | null>(null);

  useEffect(() => {
    if (!user) return;

    const key = activityKey(user);
    const raw = localStorage.getItem(key);

    const normalized = normalizeActivity(raw, tasks.length, content.roadmap.length);
    normalized.checkedTasks = normalized.checkedTasks.filter((id) => tasks.some((task) => task.id === id));
    normalized.completedTasks = normalized.checkedTasks.length;
    queueMicrotask(() => setActivity(normalized));
    localStorage.setItem(key, JSON.stringify(normalized));
  }, [content.roadmap.length, tasks, user]);

  function saveActivity(updater: (current: LearnWiseActivity) => LearnWiseActivity) {
    if (!user || !activity) return;

    const next = updater(activity);
    setActivity(next);
    localStorage.setItem(activityKey(user), JSON.stringify(next));
  }

  const roadmapProgress = activity ? clampPercent((activity.completedTopics / Math.max(activity.totalTopics, 1)) * 100) : 0;
  const taskProgress = activity ? clampPercent((activity.completedTasks / Math.max(activity.totalTasks, 1)) * 100) : 0;
  const hasAnyActivity = activity
    ? activity.completedTasks > 0 ||
      activity.completedTopics > 0 ||
      activity.savedResources > 0 ||
      activity.openedResources > 0 ||
      activity.completedResources > 0 ||
      activity.quizzesAttempted > 0 ||
      activity.learningTimeMinutes > 0 ||
      activity.searchTimeMinutes > 0
    : false;
  const healthStatus = !hasAnyActivity ? "No activity yet" : roadmapProgress > 75 ? "Excellent" : roadmapProgress >= 50 ? "Good" : "Needs Focus";
  const consistency = activity ? clampPercent((activity.learningTimeMinutes / Math.max(activity.learningTimeMinutes + activity.searchTimeMinutes, 1)) * 100) : 0;

  const quickActions = [
    { label: "Continue Roadmap", href: "/roadmap", icon: Compass },
    { label: "View Curated Resources", href: "/resources", icon: Library },
    { label: "Take Quiz", href: "/quiz", icon: ClipboardCheck },
    { label: "Check Overload Score", href: "/overload", icon: Gauge },
  ];

  if (!activity) {
    return (
      <AppShell>
        <PageHeader eyebrow="Student Dashboard" title={`${getGreeting()}, ${firstName}`} description="Loading your learning activity..." />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <PageHeader
          eyebrow="Student Dashboard"
          title={`${getGreeting()}, ${firstName}`}
          description={`${user?.classLevel ?? "Class 10"} - ${user?.goal ?? "Placement Preparation"}`}
        />
        <Link href="/design-thinking?demo=1" className={cn(buttonVariants({ size: "lg" }), "w-full gap-2 sm:w-fit")}>
          <Presentation className="size-4" />
          Faculty Demo Mode
        </Link>
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            if (!user) return;
            resetLearningActivity(user);
            const reset = normalizeActivity(localStorage.getItem(activityKey(user)), tasks.length, content.roadmap.length);
            setActivity(reset);
          }}
          className="w-full sm:w-fit"
        >
          Reset Learning Activity
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card className="animate-rise">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Current Goal</CardTitle>
            <Target className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="break-words text-2xl font-semibold leading-tight">{user?.goal}</div>
            <p className="mt-1 text-sm text-muted-foreground">{user?.classLevel}</p>
          </CardContent>
        </Card>
        <Card className="animate-rise">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Roadmap Progress</CardTitle>
            <BarChart3 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{roadmapProgress}%</div>
            <Progress value={roadmapProgress} className="mt-3" />
            <p className="mt-2 text-sm text-muted-foreground">
              {activity.completedTopics} of {activity.totalTopics} topics completed. {activity.completedTopics === 0 ? "Complete a roadmap topic to update progress." : ""}
            </p>
          </CardContent>
        </Card>
        <Card className="animate-rise">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed Tasks</CardTitle>
            <ListChecks className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{activity.completedTasks}/{activity.totalTasks}</div>
            <Progress value={taskProgress} className="mt-3" />
            <p className="mt-2 text-sm text-muted-foreground">
              {activity.completedTasks === 0 ? "Start your first task to begin tracking progress." : `${activity.learningTimeMinutes} learning minutes logged`}
            </p>
          </CardContent>
        </Card>
        <Card className="animate-rise">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Saved Resources</CardTitle>
            <BookMarked className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{activity.savedResources}</div>
            <p className="mt-1 text-sm text-muted-foreground">{activity.savedResources === 0 ? "Bookmark a resource to save it here." : `${activity.resourceSwitchCount} resource switches tracked`}</p>
          </CardContent>
        </Card>
        <Card className="animate-rise">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Quiz Performance</CardTitle>
            <BrainCircuit className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{activity.quizzesAttempted ? `${activity.averageQuizScore}%` : "Not attempted yet"}</div>
            <p className="mt-1 text-sm text-muted-foreground">{activity.quizzesAttempted ? `${activity.quizzesAttempted} quizzes attempted` : "Take your first quiz to see performance."}</p>
          </CardContent>
        </Card>
        <Card className="animate-rise">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Learning Consistency</CardTitle>
            <BookOpenCheck className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{healthStatus}</div>
            <Progress value={consistency} className="mt-3" />
            <p className="mt-2 text-sm text-muted-foreground">{hasAnyActivity ? `${consistency}% learning time ratio` : "No activity yet"}</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s learning plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tasks.map((task) => {
              const checked = activity.checkedTasks.includes(task.id);
              return (
                <div key={task.id} className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center">
                  <Checkbox
                    checked={checked}
                    aria-label={task.title}
                    onCheckedChange={(value) => {
                      const isChecked = Boolean(value);
                      saveActivity((current) => {
                        if (isChecked && current.checkedTasks.includes(task.id)) return current;
                        if (!isChecked && !current.checkedTasks.includes(task.id)) return current;

                        const checkedTasks = isChecked
                          ? [...current.checkedTasks, task.id]
                          : current.checkedTasks.filter((id) => id !== task.id);
                        const completedTasks = checkedTasks.length;
                        const completedTopics = Math.min(current.totalTopics, Math.max(0, Math.ceil((completedTasks / Math.max(current.totalTasks, 1)) * current.totalTopics)));
                        const learningTimeMinutes = Math.max(0, current.learningTimeMinutes + (isChecked ? task.minutes : -task.minutes));
                        const next = {
                          ...current,
                          checkedTasks,
                          completedTasks,
                          completedTopics,
                          learningTimeMinutes,
                        };

                        return addRecent(next, isChecked ? `Completed task: ${task.title}` : `Reopened task: ${task.title}`);
                      });
                    }}
                  />
                  <div className="flex-1">
                    <p className={cn("font-medium", checked && "text-muted-foreground line-through")}>{task.title}</p>
                    <p className="text-sm text-muted-foreground">{task.minutes} min focused learning</p>
                  </div>
                  <Badge variant={checked ? "default" : "secondary"}>{checked ? "Completed" : "Pending"}</Badge>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Personalized recommendation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="leading-7 text-muted-foreground">{recommendationFor(user?.goal ?? "Placement Preparation")}</p>
              <Button
                className="w-full"
                onClick={() => {
                  const resourceName = content.resources.items[2]?.title ?? `${user?.goal} practice set`;
                  saveActivity((current) =>
                    addRecent(
                      {
                        ...current,
                        savedResources: current.savedResources + 1,
                        resourceSwitchCount: current.resourceSwitchCount + 1,
                        searchTimeMinutes: current.searchTimeMinutes + 5,
                      },
                      `Saved resource: ${resourceName}`,
                    ),
                  );
                }}
              >
                <BookMarked className="size-4" />
                Save recommended resource
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.href}
                    variant="outline"
                    className="justify-start"
                    onClick={() => {
                      saveActivity((current) =>
                        addRecent(
                          {
                            ...current,
                            resourceSwitchCount: current.resourceSwitchCount + 1,
                            searchTimeMinutes: current.searchTimeMinutes + (action.href === "/resources" || action.href === "/overload" ? 4 : 2),
                            quizzesAttempted: action.href === "/quiz" ? current.quizzesAttempted + 1 : current.quizzesAttempted,
                            averageQuizScore: action.href === "/quiz" ? Math.round((current.averageQuizScore + 82) / 2) : current.averageQuizScore,
                          },
                          action.href === "/quiz"
                            ? `Quiz attempted: ${content.roadmap[0]?.title ?? user?.goal} Basics`
                            : `Opened ${action.label}`,
                        ),
                      );
                      router.push(action.href);
                    }}
                  >
                    <Icon className="size-4" />
                    {action.label}
                  </Button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Learning health status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-md bg-primary text-primary-foreground">
                <GraduationCap className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{healthStatus}</p>
                <p className="text-sm text-muted-foreground">
                  {hasAnyActivity ? "Based on roadmap progress from local activity." : "Start learning to build consistency."}
                </p>
              </div>
            </div>
            <div className="mt-5 grid gap-3 text-sm">
              <div className="flex items-center justify-between rounded-md border p-3">
                <span>Search time</span>
                <span>{activity.searchTimeMinutes} min</span>
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <span>Learning time</span>
                <span>{activity.learningTimeMinutes} min</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {activity.recentActivity.length ? (
              activity.recentActivity.map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-md border p-3">
                  <Repeat2 className="size-4 text-muted-foreground" />
                  <p className="text-sm font-medium">{item}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No activity yet. Start learning to see updates here.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
