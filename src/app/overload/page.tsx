"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookOpenCheck,
  BrainCircuit,
  CheckCircle2,
  Compass,
  Gauge,
  Library,
  RefreshCcw,
  RotateCcw,
  Search,
  Shuffle,
  Target,
  Timer,
  Trash2,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { type LearnWiseUser, useLearnWiseUser } from "@/lib/learnwise-client";

type ActivityData = {
  completedTasks: number;
  totalTasks: number;
  savedResources: number;
  completedResources?: number;
  openedResources?: number;
  bookmarkedResources?: number;
  incompleteCourses: number;
  completedTopics: number;
  totalTopics: number;
  quizzesAttempted: number;
  averageQuizScore: number;
  resourceSwitchCount: number;
  searchTimeMinutes: number;
  learningTimeMinutes: number;
  checkedTasks: string[];
  recentActivity: string[];
};

type ScoreLevel = {
  label: "Low" | "Moderate" | "High";
  title: string;
  color: string;
  textClass: string;
  bgClass: string;
  badgeClass: string;
};

const activityPrefix = "learnwise_activity_";

function activityKey(user: LearnWiseUser) {
  return `${activityPrefix}${user.email}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function createDefaultActivity(_user: LearnWiseUser, totalTopics: number): ActivityData {
  return {
    completedTasks: 0,
    totalTasks: Math.max(totalTopics, 1),
    savedResources: 0,
    completedResources: 0,
    openedResources: 0,
    bookmarkedResources: 0,
    incompleteCourses: 0,
    completedTopics: 0,
    totalTopics: Math.max(totalTopics, 1),
    quizzesAttempted: 0,
    averageQuizScore: 0,
    resourceSwitchCount: 0,
    searchTimeMinutes: 0,
    learningTimeMinutes: 0,
    checkedTasks: [],
    recentActivity: [],
  };
}

function normalizeActivity(raw: string | null, user: LearnWiseUser, totalTopics: number) {
  const defaults = createDefaultActivity(user, totalTopics);

  if (!raw) {
    return defaults;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ActivityData>;
    const completedTasks = clamp(Number(parsed.completedTasks ?? defaults.completedTasks), 0, Number(parsed.totalTasks ?? defaults.totalTasks));
    const totalTasks = Math.max(1, Number(parsed.totalTasks ?? defaults.totalTasks));
    const completedTopics = clamp(Number(parsed.completedTopics ?? defaults.completedTopics), 0, Number(parsed.totalTopics ?? defaults.totalTopics));
    const totalTopicCount = Math.max(1, Number(parsed.totalTopics ?? defaults.totalTopics));

    return {
      ...defaults,
      ...parsed,
      completedTasks,
      totalTasks,
      savedResources: Math.max(0, Number(parsed.savedResources ?? defaults.savedResources)),
      completedResources: Math.max(0, Number(parsed.completedResources ?? defaults.completedResources ?? 0)),
      openedResources: Math.max(0, Number(parsed.openedResources ?? defaults.openedResources ?? 0)),
      bookmarkedResources: Math.max(0, Number(parsed.bookmarkedResources ?? parsed.savedResources ?? defaults.bookmarkedResources ?? 0)),
      incompleteCourses: Math.max(0, Number(parsed.incompleteCourses ?? Math.max(totalTopicCount - completedTopics, defaults.incompleteCourses))),
      completedTopics,
      totalTopics: totalTopicCount,
      quizzesAttempted: Math.max(0, Number(parsed.quizzesAttempted ?? defaults.quizzesAttempted)),
      averageQuizScore: clamp(Number(parsed.averageQuizScore ?? defaults.averageQuizScore), 0, 100),
      resourceSwitchCount: Math.max(0, Number(parsed.resourceSwitchCount ?? defaults.resourceSwitchCount)),
      searchTimeMinutes: Math.max(0, Number(parsed.searchTimeMinutes ?? defaults.searchTimeMinutes)),
      learningTimeMinutes: Math.max(0, Number(parsed.learningTimeMinutes ?? defaults.learningTimeMinutes)),
      checkedTasks: Array.isArray(parsed.checkedTasks) ? parsed.checkedTasks : defaults.checkedTasks,
      recentActivity: Array.isArray(parsed.recentActivity) ? parsed.recentActivity : defaults.recentActivity,
    };
  } catch {
    return defaults;
  }
}

export function calculateOverloadScore(activityData: ActivityData) {
  const searchTotal = activityData.searchTimeMinutes + activityData.learningTimeMinutes;
  const searchRatio = searchTotal > 0 ? activityData.searchTimeMinutes / searchTotal : 0.5;
  const completionRate = activityData.totalTasks > 0 ? activityData.completedTasks / activityData.totalTasks : 0;
  const quizConfidencePenalty =
    activityData.quizzesAttempted === 0 ? 4 : clamp((75 - activityData.averageQuizScore) / 75, 0, 1) * 6;

  const resourceClutter = Math.min(22, activityData.savedResources * 2.2);
  const incompleteLearning = Math.min(18, activityData.incompleteCourses * 6);
  const searchBalance = searchRatio * 20;
  const switchingLoad = Math.min(16, activityData.resourceSwitchCount * 3);
  const taskCompletionLoad = (1 - clamp(completionRate, 0, 1)) * 18;

  return Math.round(clamp(resourceClutter + incompleteLearning + searchBalance + switchingLoad + taskCompletionLoad + quizConfidencePenalty, 0, 100));
}

function getScoreLevel(score: number): ScoreLevel {
  if (score <= 35) {
    return {
      label: "Low",
      title: "Low Overload",
      color: "#16a34a",
      textClass: "text-emerald-700 dark:text-emerald-300",
      bgClass: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
      badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
    };
  }

  if (score <= 70) {
    return {
      label: "Moderate",
      title: "Moderate Overload",
      color: "#f59e0b",
      textClass: "text-amber-700 dark:text-amber-300",
      bgClass: "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
      badgeClass: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
    };
  }

  return {
    label: "High",
    title: "High Overload",
    color: "#dc2626",
    textClass: "text-red-700 dark:text-red-300",
    bgClass: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
    badgeClass: "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
  };
}

function scoreRecommendation(level: ScoreLevel["label"]) {
  if (level === "Low") return "Your learning flow is healthy. Continue following your roadmap.";
  if (level === "Moderate") return "Reduce the number of resources and focus on one roadmap topic at a time.";
  return "You are overloaded. Remove unnecessary resources, stop switching platforms, and follow Focus Mode.";
}

function goalSuggestion(goal: string) {
  if (goal.includes("Data Structures") || goal.includes("DSA")) return "Focus on Arrays before moving to Linked List.";
  if (goal === "Mathematics") return "Complete Algebra practice before starting Geometry.";
  if (goal.includes("Web") || goal.includes("Full Stack")) return "Finish JavaScript basics before starting React.";
  if (goal.includes("Placement")) return "Balance Aptitude, DSA, SQL, and practice interview preparation.";
  if (goal.includes("Programming")) return "Practice one logic pattern across C, C++, Java, and Python before saving more tutorials.";
  if (goal.includes("DBMS")) return "Complete SQL joins practice before moving into normalization.";
  if (goal.includes("Physics")) return "Finish Motion numericals before starting Laws of Motion.";
  if (goal.includes("Chemistry")) return "Revise Atomic Structure before opening Organic Chemistry resources.";
  if (goal.includes("AI/ML") || goal.includes("Data Science")) return "Complete NumPy and Pandas practice before starting model training.";
  return "Complete the current roadmap topic before adding a new resource.";
}

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} hr ${remainder} min` : `${hours} hr`;
}

function factorStatus(kind: string, activity: ActivityData) {
  const completionRate = activity.totalTasks > 0 ? activity.completedTasks / activity.totalTasks : 0;
  const searchRatio =
    activity.searchTimeMinutes + activity.learningTimeMinutes > 0
      ? activity.searchTimeMinutes / (activity.searchTimeMinutes + activity.learningTimeMinutes)
      : 0;

  if (kind === "resources") return activity.savedResources <= 4 ? "Healthy" : activity.savedResources <= 8 ? "Watch" : "High";
  if (kind === "incomplete") return activity.incompleteCourses <= 1 ? "Healthy" : activity.incompleteCourses <= 3 ? "Watch" : "High";
  if (kind === "search") return searchRatio <= 0.35 ? "Healthy" : searchRatio <= 0.55 ? "Watch" : "High";
  if (kind === "switching") return activity.resourceSwitchCount <= 2 ? "Healthy" : activity.resourceSwitchCount <= 6 ? "Watch" : "High";
  if (kind === "tasks") return completionRate >= 0.75 ? "Healthy" : completionRate >= 0.5 ? "Watch" : "High";
  return activity.averageQuizScore >= 75 ? "Healthy" : activity.averageQuizScore >= 55 ? "Watch" : "High";
}

function statusClass(status: string) {
  if (status === "Healthy") return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300";
  if (status === "Watch") return "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300";
  return "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300";
}

function prependActivity(activity: ActivityData, message: string) {
  return {
    ...activity,
    recentActivity: [message, ...(activity.recentActivity ?? [])].slice(0, 6),
  };
}

export default function OverloadPage() {
  const router = useRouter();
  const { user, content, ready } = useLearnWiseUser();
  const [activity, setActivity] = useState<ActivityData | null>(null);

  const totalTopics = content.roadmap.length;

  useEffect(() => {
    if (!ready || !user) return;

    const nextActivity = normalizeActivity(localStorage.getItem(activityKey(user)), user, totalTopics);
    localStorage.setItem(activityKey(user), JSON.stringify(nextActivity));
    queueMicrotask(() => setActivity(nextActivity));
  }, [ready, totalTopics, user]);

  const score = useMemo(() => (activity ? calculateOverloadScore(activity) : 0), [activity]);
  const hasActivity = activity
    ? activity.savedResources > 0 ||
      (activity.openedResources ?? 0) > 0 ||
      (activity.completedResources ?? 0) > 0 ||
      activity.completedTasks > 0 ||
      activity.completedTopics > 0 ||
      activity.quizzesAttempted > 0 ||
      activity.searchTimeMinutes > 0 ||
      activity.learningTimeMinutes > 0 ||
      activity.resourceSwitchCount > 0
    : false;
  const level = getScoreLevel(score);

  const breakdown = useMemo(() => {
    if (!activity) return [];

    return [
      {
        title: "Resource Clutter",
        icon: Library,
        value: `${activity.savedResources} saved`,
        status: factorStatus("resources", activity),
        explanation: "More saved resources create more choices before each study block.",
      },
      {
        title: "Incomplete Learning",
        icon: AlertTriangle,
        value: `${activity.incompleteCourses} incomplete`,
        status: factorStatus("incomplete", activity),
        explanation: "Started but unfinished courses increase mental load and guilt.",
      },
      {
        title: "Search vs Learning Balance",
        icon: Search,
        value: `${formatMinutes(activity.searchTimeMinutes)} / ${formatMinutes(activity.learningTimeMinutes)}`,
        status: factorStatus("search", activity),
        explanation: "Searching should support learning, not replace it.",
      },
      {
        title: "Resource Switching",
        icon: Shuffle,
        value: `${activity.resourceSwitchCount} switches`,
        status: factorStatus("switching", activity),
        explanation: "Frequent switching breaks focus and delays completion.",
      },
      {
        title: "Task Completion",
        icon: CheckCircle2,
        value: `${activity.completedTasks}/${activity.totalTasks} done`,
        status: factorStatus("tasks", activity),
        explanation: "Low completion means the roadmap needs a smaller next action.",
      },
      {
        title: "Quiz Confidence",
        icon: BrainCircuit,
        value: activity.quizzesAttempted ? `${activity.averageQuizScore}% average` : "No quiz yet",
        status: factorStatus("quiz", activity),
        explanation: "Quiz confidence adds a small signal about concept clarity.",
      },
    ];
  }, [activity]);

  function saveActivity(updater: (current: ActivityData) => ActivityData) {
    if (!user || !activity) return;

    const nextActivity = updater(activity);
    localStorage.setItem(activityKey(user), JSON.stringify(nextActivity));
    setActivity(nextActivity);
  }

  function resetDemoData() {
    if (!user || !activity) return;

    const defaults = createDefaultActivity(user, totalTopics);
    const nextActivity = {
      ...activity,
      savedResources: defaults.savedResources,
      completedResources: defaults.completedResources,
      openedResources: defaults.openedResources,
      bookmarkedResources: defaults.bookmarkedResources,
      incompleteCourses: defaults.incompleteCourses,
      completedTasks: defaults.completedTasks,
      totalTasks: defaults.totalTasks,
      completedTopics: defaults.completedTopics,
      totalTopics: defaults.totalTopics,
      resourceSwitchCount: defaults.resourceSwitchCount,
      searchTimeMinutes: defaults.searchTimeMinutes,
      learningTimeMinutes: defaults.learningTimeMinutes,
      quizzesAttempted: defaults.quizzesAttempted,
      averageQuizScore: defaults.averageQuizScore,
      recentActivity: [],
    };

    localStorage.setItem(activityKey(user), JSON.stringify(nextActivity));
    setActivity(nextActivity);
  }

  const controls = [
    {
      label: "Add saved resource",
      icon: Library,
      action: () =>
        saveActivity((current) =>
          prependActivity(
            {
              ...current,
              savedResources: current.savedResources + 1,
              resourceSwitchCount: current.resourceSwitchCount + 1,
              searchTimeMinutes: current.searchTimeMinutes + 3,
            },
            `Saved a new ${user?.goal ?? "learning"} resource`,
          ),
        ),
    },
    {
      label: "Mark resource as unnecessary",
      icon: Trash2,
      action: () =>
        saveActivity((current) =>
          prependActivity(
            {
              ...current,
              savedResources: Math.max(0, current.savedResources - 1),
            },
            "Removed one unnecessary resource",
          ),
        ),
    },
    {
      label: "Add incomplete course",
      icon: AlertTriangle,
      action: () =>
        saveActivity((current) =>
          prependActivity(
            {
              ...current,
              incompleteCourses: current.incompleteCourses + 1,
            },
            "Added one incomplete course to the overload view",
          ),
        ),
    },
    {
      label: "Complete one task",
      icon: CheckCircle2,
      action: () =>
        saveActivity((current) =>
          prependActivity(
            {
              ...current,
              completedTasks: Math.min(current.totalTasks, current.completedTasks + 1),
              completedTopics: Math.min(current.totalTopics, current.completedTopics + 1),
              incompleteCourses: Math.max(0, current.incompleteCourses - 1),
              learningTimeMinutes: current.learningTimeMinutes + 15,
            },
            "Completed one overload-reducing learning task",
          ),
        ),
    },
    {
      label: "Simulate 10 minutes searching",
      icon: Search,
      action: () =>
        saveActivity((current) =>
          prependActivity(
            {
              ...current,
              searchTimeMinutes: current.searchTimeMinutes + 10,
            },
            "Spent 10 minutes searching for resources",
          ),
        ),
    },
    {
      label: "Simulate 10 minutes learning",
      icon: Timer,
      action: () =>
        saveActivity((current) =>
          prependActivity(
            {
              ...current,
              learningTimeMinutes: current.learningTimeMinutes + 10,
            },
            "Spent 10 minutes in focused learning",
          ),
        ),
    },
    {
      label: "Switch resource",
      icon: RefreshCcw,
      action: () =>
        saveActivity((current) =>
          prependActivity(
            {
              ...current,
              resourceSwitchCount: current.resourceSwitchCount + 1,
              searchTimeMinutes: current.searchTimeMinutes + 2,
            },
            "Switched to another learning resource",
          ),
        ),
    },
  ];

  return (
    <AppShell>
      <PageHeader
        eyebrow="Information Overload Score"
        title="Measure confusion before it becomes lost learning time"
        description="The score uses saved resources, incomplete courses, task progress, quiz confidence, search time, and resource switching to show when a student needs a simpler path."
      />

      {!activity ? (
        <Card>
          <CardContent className="py-10 text-sm text-muted-foreground">Preparing overload signals...</CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
            <Card className="animate-rise overflow-hidden">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle>Information Overload Score</CardTitle>
                  <Badge variant="outline" className={hasActivity ? level.badgeClass : ""}>
                    {hasActivity ? level.title : "Pending"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
                <div
                  className="grid size-48 place-items-center rounded-full p-4 shadow-inner"
                  style={{
                    background: `conic-gradient(${hasActivity ? level.color : "#94a3b8"} ${hasActivity ? score * 3.6 : 0}deg, rgba(148, 163, 184, 0.22) 0deg)`,
                  }}
                >
                  <div className="grid size-36 place-items-center rounded-full border bg-card text-center">
                    <div>
                      <div className={`text-5xl font-semibold tracking-tight ${hasActivity ? level.textClass : "text-muted-foreground"}`}>{hasActivity ? score : 0}</div>
                      <div className="text-sm text-muted-foreground">{hasActivity ? "out of 100" : "Pending"}</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className={`rounded-md p-4 ${hasActivity ? level.bgClass : "bg-muted/40"}`}>
                    <div className="mb-1 flex items-center gap-2 font-medium">
                      <Gauge className="size-4" />
                      Status: {hasActivity ? level.label : "Not enough activity"}
                    </div>
                    <p className="text-sm leading-6">
                      {hasActivity ? scoreRecommendation(level.label) : "Not enough activity to calculate overload yet."}
                    </p>
                  </div>
                  <Progress value={hasActivity ? score : 0} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md border p-3">
                      <div className="text-xs text-muted-foreground">Searching</div>
                      <div className="mt-1 text-2xl font-semibold">{formatMinutes(activity.searchTimeMinutes)}</div>
                    </div>
                    <div className="rounded-md border p-3">
                      <div className="text-xs text-muted-foreground">Learning</div>
                      <div className="mt-1 text-2xl font-semibold">{formatMinutes(activity.learningTimeMinutes)}</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="animate-rise">
              <CardHeader>
                <CardTitle>Personalized recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border bg-muted/30 p-4">
                  <div className="mb-2 flex items-center gap-2 font-medium">
                    <Target className="size-4 text-primary" />
                    For {user?.goal}
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{goalSuggestion(user?.goal ?? "")}</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <Button onClick={() => router.push("/planner")} className="w-full">
                    <Timer className="size-4" />
                    Go to Focus Mode
                  </Button>
                  <Button variant="outline" onClick={() => router.push("/resources")} className="w-full">
                    <BookOpenCheck className="size-4" />
                    Resources
                  </Button>
                  <Button variant="outline" onClick={() => router.push("/roadmap")} className="w-full">
                    <Compass className="size-4" />
                    Roadmap
                  </Button>
                </div>
                <div className="rounded-md border p-4 text-sm leading-6 text-muted-foreground">
                  Your overload score is calculated using your learning behavior, resource usage, incomplete courses, and time spent searching compared to actual learning.
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {breakdown.map((factor) => (
              <Card key={factor.title}>
                <CardHeader className="space-y-0 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="grid size-9 place-items-center rounded-md bg-primary/10 text-primary">
                        <factor.icon className="size-4" />
                      </div>
                      <CardTitle className="text-base">{factor.title}</CardTitle>
                    </div>
                    <Badge variant="outline" className={statusClass(factor.status)}>
                      {factor.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-semibold">{factor.value}</div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{factor.explanation}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle>Interactive overload simulation</CardTitle>
                    <Button variant="ghost" size="sm" onClick={resetDemoData}>
                      <RotateCcw className="size-4" />
                    Reset Learning Activity
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {controls.map((control) => (
                  <Button key={control.label} variant="outline" className="justify-start" onClick={control.action}>
                    <control.icon className="size-4" />
                    {control.label}
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent overload activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(activity.recentActivity ?? []).length ? (activity.recentActivity ?? []).slice(0, 5).map((item) => (
                  <div key={item} className="flex gap-3 rounded-md border p-3">
                    <div className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                      <CheckCircle2 className="size-3.5" />
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">{item}</p>
                  </div>
                )) : <p className="rounded-md border p-4 text-sm text-muted-foreground">No activity yet. Start learning to see updates here.</p>}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </AppShell>
  );
}
