"use client";

import { useEffect, useMemo, useState } from "react";
import { BellRing, CalendarPlus, CheckCircle2, Trash2 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { activityKey, normalizeActivity, useLearnWiseUser, type LearnWiseActivity } from "@/lib/learnwise-client";
import { safeGet, safeSet } from "@/lib/storage";

type ReminderType = "Revision" | "Quiz" | "Resource" | "Roadmap" | "Practice";
type Priority = "Low" | "Medium" | "High";
type ReminderStatus = "Pending" | "Completed";

type Reminder = {
  id: string;
  title: string;
  type: ReminderType;
  date: string;
  time: string;
  priority: Priority;
  status: ReminderStatus;
  auto?: boolean;
};

const reminderTypes: ReminderType[] = ["Revision", "Quiz", "Resource", "Roadmap", "Practice"];
const priorities: Priority[] = ["Low", "Medium", "High"];

function reminderKey(email: string) {
  return `learnwise_reminders_${email}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function readReminders(raw: string | null): Reminder[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Reminder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function autoReminder(id: string, title: string, type: ReminderType, priority: Priority): Reminder {
  return {
    id,
    title,
    type,
    date: today(),
    time: "18:00",
    priority,
    status: "Pending",
    auto: true,
  };
}

export default function RemindersPage() {
  const { user, content } = useLearnWiseUser();
  const [activity, setActivity] = useState<LearnWiseActivity | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ReminderType>("Revision");
  const [date, setDate] = useState(today());
  const [time, setTime] = useState("18:00");
  const [priority, setPriority] = useState<Priority>("Medium");

  useEffect(() => {
    if (!user) return;
    const next = normalizeActivity(JSON.stringify(safeGet(activityKey(user), null)), content.planner.length, content.roadmap.length);
    queueMicrotask(() => setActivity(next));
  }, [content.planner.length, content.roadmap.length, user]);

  const generatedReminders = useMemo(() => {
    if (!user || !activity) return [];
    const nextTopic = content.roadmap[activity.completedTopics]?.title ?? content.roadmap[0]?.title ?? user.goal;
    const output: Reminder[] = [];

    if (activity.quizzesAttempted > 0 && activity.lastQuizScore < 60) {
      output.push(autoReminder(`auto-weak-${nextTopic}`, `Revise weak topic: ${activity.weakArea || nextTopic}`, "Revision", "High"));
    }

    if (activity.completedTopics < activity.totalTopics) {
      output.push(autoReminder(`auto-roadmap-${nextTopic}`, `Continue current topic: ${nextTopic}`, "Roadmap", "Medium"));
    }

    if (activity.completedTasks < activity.totalTasks) {
      output.push(autoReminder("auto-planner-task", "Complete today's pending study task", "Practice", "Medium"));
    }

    output.push(autoReminder("auto-quiz", `Attempt a quiz for ${nextTopic}`, "Quiz", "Low"));
    return output;
  }, [activity, content.roadmap, user]);

  useEffect(() => {
    if (!user) return;
    const saved = readReminders(JSON.stringify(safeGet(reminderKey(user.email), [])));
    const merged = [
      ...generatedReminders,
      ...saved.filter((item) => !item.auto),
    ];
    queueMicrotask(() => setReminders(merged));
    safeSet(reminderKey(user.email), merged);
  }, [generatedReminders, user]);

  function save(next: Reminder[]) {
    if (!user) return;
    setReminders(next);
    safeSet(reminderKey(user.email), next);
  }

  function addReminder() {
    if (!title.trim()) return;
    save([
      {
        id: `${Date.now()}-${title}`.replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
        title: title.trim(),
        type,
        date,
        time,
        priority,
        status: "Pending",
      },
      ...reminders,
    ]);
    setTitle("");
  }

  const upcoming = reminders.filter((reminder) => reminder.status === "Pending").slice(0, 5);

  return (
    <AppShell>
      <PageHeader
        eyebrow="Smart Reminders"
        title="Remember what matters next"
        description="Set useful reminders for revision, quizzes, resources, roadmap tasks, and practice work."
      />

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Reminders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.length ? upcoming.map((reminder) => (
              <div key={reminder.id} className="flex items-start gap-3 rounded-md border p-3">
                <BellRing className="mt-0.5 size-4 text-primary" />
                <div className="flex-1">
                  <p className="font-medium">{reminder.title}</p>
                  <p className="text-sm text-muted-foreground">{reminder.date} at {reminder.time}</p>
                </div>
                <Badge variant={reminder.priority === "High" ? "default" : "secondary"}>{reminder.priority}</Badge>
              </div>
            )) : (
              <p className="rounded-md border p-4 text-sm text-muted-foreground">No upcoming reminders yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add Reminder</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="reminder-title">Reminder Title</Label>
              <Input id="reminder-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Revise SQL joins" />
            </div>
            <div className="space-y-2">
              <Label>Reminder Type</Label>
              <Select value={type} onValueChange={(value) => value && setType(value as ReminderType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{reminderTypes.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(value) => value && setPriority(value as Priority)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{priorities.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reminder-date">Date</Label>
              <Input id="reminder-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reminder-time">Time</Label>
              <Input id="reminder-time" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
            </div>
            <Button className="md:col-span-2" onClick={addReminder}>
              <CalendarPlus className="size-4" />
              Add Reminder
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Reminder List</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {reminders.length ? reminders.map((reminder) => (
            <div key={reminder.id} className="grid gap-3 rounded-md border p-4 md:grid-cols-[1fr_auto_auto] md:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{reminder.title}</p>
                  {reminder.auto && <Badge variant="outline">Auto</Badge>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{reminder.type} - {reminder.date} at {reminder.time}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant={reminder.priority === "High" ? "default" : "secondary"}>{reminder.priority}</Badge>
                <Badge variant={reminder.status === "Completed" ? "default" : "outline"}>{reminder.status}</Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => save(reminders.map((item) => item.id === reminder.id ? { ...item, status: "Completed" } : item))}
                  disabled={reminder.status === "Completed"}
                >
                  <CheckCircle2 className="size-4" />
                  Mark Complete
                </Button>
                <Button size="sm" variant="outline" onClick={() => save(reminders.filter((item) => item.id !== reminder.id))}>
                  <Trash2 className="size-4" />
                  Delete
                </Button>
              </div>
            </div>
          )) : (
            <p className="rounded-md border p-4 text-sm text-muted-foreground">No reminders saved yet.</p>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
