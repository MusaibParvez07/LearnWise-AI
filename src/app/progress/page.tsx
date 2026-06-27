"use client";

import { useEffect, useMemo, useState } from "react";
import { BookMarked, BookOpenCheck, CheckSquare, GraduationCap, Library, Trophy } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { activityKey, normalizeActivity, useLearnWiseUser, type LearnWiseActivity } from "@/lib/learnwise-client";
import { safeGet, safeSet } from "@/lib/storage";

function percent(done: number, total: number) {
  return total ? Math.round((done / total) * 100) : 0;
}

function hasActivity(activity: LearnWiseActivity) {
  return (
    activity.completedTopics > 0 ||
    activity.completedTasks > 0 ||
    activity.completedResources > 0 ||
    activity.openedResources > 0 ||
    activity.bookmarkedResources > 0 ||
    activity.quizzesAttempted > 0 ||
    activity.learningTimeMinutes > 0
  );
}

function learningStatus(activity: LearnWiseActivity, overall: number) {
  if (!hasActivity(activity)) return "Not Started";
  if (overall < 20) return "Getting Started";
  if (overall < 50) return "In Progress";
  if (overall < 75) return "Consistent Learner";
  return "Strong Progress";
}

export default function ProgressPage() {
  const { user, content } = useLearnWiseUser();
  const [activity, setActivity] = useState<LearnWiseActivity | null>(null);

  useEffect(() => {
    if (!user) return;
    const next = normalizeActivity(JSON.stringify(safeGet(activityKey(user), null)), content.planner.length, content.roadmap.length);
    queueMicrotask(() => setActivity(next));
    safeSet(activityKey(user), next);
  }, [content.planner.length, content.roadmap.length, user]);

  const metrics = useMemo(() => {
    const roadmapPercent = activity ? percent(activity.completedTopics, activity.totalTopics) : 0;
    const taskPercent = activity ? percent(activity.completedTasks, activity.totalTasks) : 0;
    const resourcePercent = activity ? percent(activity.completedResources, Math.max(content.roadmap.length, 1)) : 0;
    const quizPercent = activity?.quizzesAttempted ? activity.averageQuizScore : 0;
    const overall = activity ? Math.round((roadmapPercent + taskPercent + resourcePercent + quizPercent) / 4) : 0;
    return { roadmapPercent, taskPercent, resourcePercent, quizPercent, overall };
  }, [activity, content.roadmap.length]);

  const currentTopic = useMemo(() => {
    if (!activity) return content.roadmap[0]?.title ?? "Current topic";
    return content.roadmap[activity.completedTopics]?.title ?? "Roadmap completed";
  }, [activity, content.roadmap]);
  const nextTopic = useMemo(() => {
    if (!activity) return content.roadmap[1]?.title ?? "Next topic";
    return content.roadmap[activity.completedTopics + 1]?.title ?? (activity.completedTopics >= activity.totalTopics ? "All topics completed" : "Next roadmap topic");
  }, [activity, content.roadmap]);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Progress Dashboard"
        title={`Progress for ${user?.goal ?? "your learning goal"}`}
        description="Progress is calculated from your saved roadmap, planner, resource, and quiz activity only."
      />

      {!activity ? (
        <Card>
          <CardContent className="py-10 text-sm text-muted-foreground">Loading progress...</CardContent>
        </Card>
      ) : !hasActivity(activity) ? (
        <Card>
          <CardContent className="py-10 text-sm text-muted-foreground">
            Your progress will appear once you complete roadmap topics, resources, tasks, or quizzes.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card className="animate-rise">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>Overall Learning Progress</CardTitle>
                <Badge variant="secondary">{learningStatus(activity, metrics.overall)}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-2 flex justify-between text-sm">
                <span>{metrics.overall}% complete</span>
                <span>{activity.learningTimeMinutes} min learning time</span>
              </div>
              <Progress value={metrics.overall} />
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <GraduationCap className="size-4 text-primary" />
                  Roadmap Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>{activity.completedTopics}/{activity.totalTopics} topics completed</span>
                  <span>{metrics.roadmapPercent}%</span>
                </div>
                <Progress value={metrics.roadmapPercent} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground">Current topic</p>
                    <p className="mt-1 font-medium">{currentTopic}</p>
                  </div>
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground">Next topic</p>
                    <p className="mt-1 font-medium">{nextTopic}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckSquare className="size-4 text-primary" />
                  Task Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span>{activity.completedTasks}/{activity.totalTasks} tasks completed</span>
                  <span>{metrics.taskPercent}%</span>
                </div>
                <Progress value={metrics.taskPercent} />
                <div className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground">Pending tasks</p>
                  <p className="mt-1 text-2xl font-semibold">{Math.max(0, activity.totalTasks - activity.completedTasks)}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { title: "Opened Resources", value: activity.openedResources, icon: Library },
              { title: "Completed Resources", value: activity.completedResources, icon: BookOpenCheck },
              { title: "Bookmarked Resources", value: activity.bookmarkedResources, icon: BookMarked },
              { title: "Learning Time", value: `${activity.learningTimeMinutes} min`, icon: GraduationCap },
            ].map((item) => (
              <Card key={item.title}>
                <CardContent className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-sm text-muted-foreground">{item.title}</p>
                    <p className="mt-2 text-3xl font-semibold">{item.value}</p>
                  </div>
                  <div className="grid size-10 place-items-center rounded-md bg-primary/10 text-primary">
                    <item.icon className="size-5" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Trophy className="size-4 text-primary" />
                Quiz Progress
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Quizzes attempted</p>
                <p className="mt-1 text-2xl font-semibold">{activity.quizzesAttempted}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Average score</p>
                <p className="mt-1 text-2xl font-semibold">{activity.quizzesAttempted ? `${activity.averageQuizScore}%` : "Not attempted"}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Last score</p>
                <p className="mt-1 text-2xl font-semibold">{activity.quizzesAttempted ? `${activity.lastQuizScore}%` : "Not attempted"}</p>
              </div>
              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground">Weak area</p>
                <p className="mt-1 font-medium">{activity.weakArea || "No weak area recorded"}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {activity.recentActivity.length ? (
                activity.recentActivity.slice(0, 6).map((item) => (
                  <div key={item} className="rounded-md border p-3 text-sm text-muted-foreground">
                    {item}
                  </div>
                ))
              ) : (
                <p className="rounded-md border p-4 text-sm text-muted-foreground">No recent activity yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
