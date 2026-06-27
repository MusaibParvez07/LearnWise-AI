"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { activityKey, normalizeActivity, plannerKey, recordLearningEvent, useLearnWiseUser } from "@/lib/learnwise-client";
import { safeGet, safeSet } from "@/lib/storage";

type PlannerState = {
  completedTasks: string[];
  revisionTasks?: string[];
};

type PlannerTask = {
  time: string;
  task: string;
  energy: string;
  done?: boolean;
};

function readPlannerState(raw: string | null): PlannerState {
  if (!raw) return { completedTasks: [] };
  try {
    const parsed = JSON.parse(raw) as Partial<PlannerState>;
    return {
      completedTasks: Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [],
      revisionTasks: Array.isArray(parsed.revisionTasks) ? parsed.revisionTasks : [],
    };
  } catch {
    return { completedTasks: [] };
  }
}

function buildTasks(baseTasks: PlannerTask[], revisionTasks: string[] = []) {
  const revisionItems = revisionTasks.map((task) => ({ time: "Revision", task, energy: "Focus", done: false }));
  return [...revisionItems, ...baseTasks].map((item, index) => ({
    ...item,
    id: `${index}-${item.task}`.replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
    done: false,
  }));
}

export default function PlannerPage() {
  const { user, content } = useLearnWiseUser();
  const [planner, setPlanner] = useState<PlannerState>({ completedTasks: [] });
  const tasks = useMemo(() => buildTasks(content.planner, planner.revisionTasks ?? []), [content.planner, planner.revisionTasks]);

  useEffect(() => {
    if (!user) return;
    const state = safeGet<PlannerState>(plannerKey(user), { completedTasks: [], revisionTasks: [] });
    const normalizedState = readPlannerState(JSON.stringify(state));
    const loadedTasks = buildTasks(content.planner, normalizedState.revisionTasks ?? []);
    normalizedState.completedTasks = normalizedState.completedTasks.filter((id) => loadedTasks.some((task) => task.id === id));
    queueMicrotask(() => setPlanner(normalizedState));
    safeSet(plannerKey(user), normalizedState);

    const activity = normalizeActivity(JSON.stringify(safeGet(activityKey(user), null)), loadedTasks.length, content.roadmap.length);
    activity.completedTasks = normalizedState.completedTasks.length;
    activity.checkedTasks = normalizedState.completedTasks;
    safeSet(activityKey(user), activity);
  }, [content.planner, content.roadmap.length, user]);

  function updateTask(taskId: string, checked: boolean, minutes: number, taskTitle: string) {
    if (!user) return;

    const completedTasks = checked
      ? [...planner.completedTasks.filter((id) => id !== taskId), taskId]
      : planner.completedTasks.filter((id) => id !== taskId);
    const nextPlanner = { ...planner, completedTasks };
    setPlanner(nextPlanner);
    safeSet(plannerKey(user), nextPlanner);

    const activity = normalizeActivity(JSON.stringify(safeGet(activityKey(user), null)), tasks.length, content.roadmap.length);
    activity.completedTasks = completedTasks.length;
    activity.checkedTasks = completedTasks;
    activity.learningTimeMinutes = Math.max(0, activity.learningTimeMinutes + (checked ? minutes : -minutes));
    activity.recentActivity = checked
      ? [`Completed task: ${taskTitle}`, ...activity.recentActivity.filter((item) => item !== `Completed task: ${taskTitle}`)].slice(0, 6)
      : activity.recentActivity.filter((item) => item !== `Completed task: ${taskTitle}`);
    safeSet(activityKey(user), activity);
    if (checked) {
      recordLearningEvent(user, { type: "task", label: `Completed task: ${taskTitle}`, minutes });
    }
    window.dispatchEvent(new Event("learnwise-activity-change"));
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Daily Study Planner"
        title={`Today's plan for ${user?.goal ?? "Placement Preparation"}`}
        description="The plan starts empty and updates your progress only when you complete real study tasks."
      />
      <div className="grid gap-3">
        {tasks.map((item) => {
          const done = planner.completedTasks.includes(item.id);
          const Icon = done ? CheckCircle2 : Circle;
          return (
            <Card key={item.id} className="animate-rise">
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3 sm:w-32">
                  <Checkbox checked={done} aria-label={item.task} onCheckedChange={(value) => updateTask(item.id, Boolean(value), 20, item.task)} />
                  <span className="font-medium">{item.time}</span>
                </div>
                <Icon className="size-5 text-muted-foreground" />
                <p className="flex-1 font-medium">{item.task}</p>
                <Badge variant={done ? "default" : "secondary"}>{done ? "Completed" : item.energy}</Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Button className="mt-5" variant="outline">
        {planner.completedTasks.length}/{tasks.length} tasks completed
      </Button>
    </AppShell>
  );
}
