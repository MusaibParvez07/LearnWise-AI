"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, CalendarDays, Clock, GraduationCap, Library, Trophy } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { MetricCard } from "@/components/metric-card";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { activityKey, normalizeActivity, useLearnWiseUser, type LearnWiseActivity, type LearnWiseActivityEvent } from "@/lib/learnwise-client";
import { safeGet } from "@/lib/storage";

type DailySummary = {
  key: string;
  label: string;
  tasks: number;
  resources: number;
  quizzes: number;
  topics: number;
  minutes: number;
};

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function isCompletedResource(event: LearnWiseActivityEvent) {
  return event.type === "resource" && event.label.toLowerCase().startsWith("completed resource");
}

function buildWeek(events: LearnWiseActivityEvent[]) {
  const today = startOfToday();
  const days: DailySummary[] = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return {
      key: dateKey(date),
      label: date.toLocaleDateString("en-IN", { weekday: "short" }),
      tasks: 0,
      resources: 0,
      quizzes: 0,
      topics: 0,
      minutes: 0,
    };
  });
  const byKey = new Map(days.map((day) => [day.key, day]));

  events.forEach((event) => {
    const day = byKey.get(dateKey(new Date(event.timestamp)));
    if (!day) return;
    if (event.type === "task") day.tasks += 1;
    if (isCompletedResource(event)) day.resources += 1;
    if (event.type === "quiz") day.quizzes += 1;
    if (event.type === "roadmap") day.topics += 1;
    day.minutes += event.minutes ?? 0;
  });

  return days;
}

function hasAnalytics(activity: LearnWiseActivity) {
  return activity.activityHistory.length > 0;
}

function productivityInsight(summary: { tasks: number; resources: number; quizzes: number; topics: number; minutes: number }, activity: LearnWiseActivity) {
  if (summary.tasks > summary.resources) return "You completed more tasks than resources this week.";
  if (summary.resources > summary.tasks) return "You completed more resources than planner tasks this week.";
  if (activity.openedResources > activity.completedResources) return "You spent more time opening resources than completing them.";
  if (summary.quizzes > 0) return "You included self-evaluation in your learning flow this week.";
  return "Your activity is balanced, but one small daily task can make the pattern stronger.";
}

function consistencyLabel(activeDays: number) {
  if (activeDays === 0) return "No activity";
  if (activeDays <= 2) return "Low consistency";
  if (activeDays <= 4) return "Moderate consistency";
  return "Strong consistency";
}

function recommendation(activity: LearnWiseActivity, activeDays: number) {
  const overloadSignals = activity.resourceSwitchCount >= 6 || activity.searchTimeMinutes > activity.learningTimeMinutes;
  if (!hasAnalytics(activity)) return "Start with your first roadmap task.";
  if (activeDays <= 2) return "Try completing one small task daily.";
  if (overloadSignals) return "Use Focus Mode and reduce resource switching.";
  if (activity.quizzesAttempted > 0 && activity.averageQuizScore < 70) return "Revise weak topics before moving ahead.";
  return "Keep following your roadmap and complete one resource before opening another.";
}

export default function AnalyticsPage() {
  const { user, content } = useLearnWiseUser();
  const [activity, setActivity] = useState<LearnWiseActivity | null>(null);

  useEffect(() => {
    if (!user) return;
    const next = normalizeActivity(JSON.stringify(safeGet(activityKey(user), null)), content.planner.length, content.roadmap.length);
    queueMicrotask(() => setActivity(next));
  }, [content.planner.length, content.roadmap.length, user]);

  const week = useMemo(() => buildWeek(activity?.activityHistory ?? []), [activity?.activityHistory]);
  const summary = useMemo(
    () =>
      week.reduce(
        (acc, day) => ({
          tasks: acc.tasks + day.tasks,
          resources: acc.resources + day.resources,
          quizzes: acc.quizzes + day.quizzes,
          topics: acc.topics + day.topics,
          minutes: acc.minutes + day.minutes,
        }),
        { tasks: 0, resources: 0, quizzes: 0, topics: 0, minutes: 0 },
      ),
    [week],
  );
  const activeDays = week.filter((day) => day.tasks + day.resources + day.quizzes + day.topics > 0).length;
  const maxDaily = Math.max(1, ...week.map((day) => day.tasks + day.resources + day.quizzes + day.topics));

  return (
    <AppShell>
      <PageHeader
        eyebrow="Weekly Analytics"
        title="Real learning activity for this week"
        description="Analytics are generated only from dated actions saved for your account."
      />

      {!activity ? (
        <Card>
          <CardContent className="py-10 text-sm text-muted-foreground">Loading analytics...</CardContent>
        </Card>
      ) : !hasAnalytics(activity) ? (
        <Card>
          <CardContent className="py-10 text-sm text-muted-foreground">
            Weekly analytics will appear after you complete learning activities.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <MetricCard title="Learning time" value={`${summary.minutes} min`} detail="This week" icon={Clock} />
            <MetricCard title="Tasks completed" value={`${summary.tasks}`} detail="This week" icon={Activity} />
            <MetricCard title="Resources completed" value={`${summary.resources}`} detail="This week" icon={Library} />
            <MetricCard title="Quizzes attempted" value={`${summary.quizzes}`} detail="This week" icon={Trophy} />
            <MetricCard title="Topics completed" value={`${summary.topics}`} detail="This week" icon={GraduationCap} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="size-5 text-primary" />
                Daily Activity Chart
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {week.map((day) => {
                const total = day.tasks + day.resources + day.quizzes + day.topics;
                return (
                  <div key={day.key} className="grid gap-2 md:grid-cols-[70px_1fr_150px] md:items-center">
                    <div className="text-sm font-medium">{day.label}</div>
                    <Progress value={(total / maxDaily) * 100} />
                    <div className="text-sm text-muted-foreground">
                      {total} actions, {day.minutes} min
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Productivity Insight</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">
                {productivityInsight(summary, activity)}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Consistency Score</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">{activeDays}/7 days</p>
                <p className="mt-2 text-sm text-muted-foreground">{consistencyLabel(activeDays)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Recommendation</CardTitle>
              </CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">
                {recommendation(activity, activeDays)}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </AppShell>
  );
}
