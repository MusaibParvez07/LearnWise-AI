"use client";

import { useEffect, useMemo, useState } from "react";

import { getPersonalizedContent, type LearningGoal } from "@/data/learning-data";

export type LearnWiseUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  classLevel: string;
  goal: LearningGoal;
  role: "admin" | "student";
  createdAt: string;
  lastLogin?: string;
};

export type LearnWiseActivityEvent = {
  id: string;
  type: "task" | "resource" | "quiz" | "roadmap";
  label: string;
  timestamp: string;
  minutes?: number;
  score?: number;
  topic?: string;
  date?: string;
  timeSpent?: number;
};

const USER_KEY = "learnwise_user";
const USERS_KEY = "learnwise_users";
const SESSION_KEY = "learnwise_session";
const ACTIVITY_PREFIX = "learnwise_activity_";
const PLANNER_PREFIX = "learnwise_planner_";
const QUIZ_PREFIX = "learnwise_quiz_";
const ANALYTICS_PREFIX = "learnwise_analytics_";
const ADMIN_EMAILS = ["admin@learnwise.ai", "musaib@learnwise.ai"];

function userId(email: string) {
  return email.trim().toLowerCase();
}

function nowIso() {
  return new Date().toISOString();
}

function normalizeUser(user: Partial<LearnWiseUser> & { email: string; password?: string }): LearnWiseUser {
  const email = userId(user.email);
  return {
    id: user.id ?? email,
    name: user.name ?? (email === "admin@learnwise.ai" ? "LearnWise Admin" : "Student"),
    email,
    // Password handling is for local demo only. Production version should use hashed passwords and secure backend authentication.
    password: user.password ?? "",
    classLevel: user.classLevel ?? "UG / Undergraduate",
    goal: user.goal ?? "Data Structures and Algorithms",
    role: user.role ?? (ADMIN_EMAILS.includes(email) ? "admin" : "student"),
    createdAt: user.createdAt ?? nowIso(),
    lastLogin: user.lastLogin,
  };
}

function defaultAdmin(): LearnWiseUser {
  return normalizeUser({
    id: "admin@learnwise.ai",
    name: "LearnWise Admin",
    email: "admin@learnwise.ai",
    password: "admin123",
    classLevel: "Admin",
    goal: "Platform Management",
    role: "admin",
    createdAt: nowIso(),
  });
}

export function getAllUsers(): LearnWiseUser[] {
  const usersByEmail = new Map<string, LearnWiseUser>();

  try {
    const rawUsers = localStorage.getItem(USERS_KEY);
    if (rawUsers) {
      (JSON.parse(rawUsers) as Array<Partial<LearnWiseUser> & { email: string }>).forEach((user) => {
        if (user?.email) usersByEmail.set(userId(user.email), normalizeUser(user));
      });
    }
  } catch {
    localStorage.removeItem(USERS_KEY);
  }

  try {
    const legacyRaw = localStorage.getItem(USER_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<LearnWiseUser> & { email: string };
      if (legacy?.email) usersByEmail.set(userId(legacy.email), normalizeUser(legacy));
    }
  } catch {
    localStorage.removeItem(USER_KEY);
  }

  if (!usersByEmail.has("admin@learnwise.ai")) {
    usersByEmail.set("admin@learnwise.ai", defaultAdmin());
  }

  const users = Array.from(usersByEmail.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return users;
}

export function getUserByEmail(email: string) {
  return getAllUsers().find((user) => user.email === userId(email)) ?? null;
}

export function isAdminUser(user: LearnWiseUser | null | undefined) {
  return Boolean(user && user.role === "admin" && ADMIN_EMAILS.includes(user.email));
}

export type LearnWiseActivity = {
  completedTasks: number;
  totalTasks: number;
  savedResources: number;
  completedResources: number;
  openedResources: number;
  bookmarkedResources: number;
  completedTopics: number;
  totalTopics: number;
  quizzesAttempted: number;
  averageQuizScore: number;
  lastQuizScore: number;
  weakArea: string;
  resourceSwitchCount: number;
  searchTimeMinutes: number;
  learningTimeMinutes: number;
  incompleteCourses: number;
  streak: number;
  checkedTasks: string[];
  recentActivity: string[];
  activityHistory: LearnWiseActivityEvent[];
};

export function activityKey(user: LearnWiseUser) {
  return `${ACTIVITY_PREFIX}${user.email}`;
}

export function plannerKey(user: LearnWiseUser) {
  return `${PLANNER_PREFIX}${user.email}`;
}

export function quizKey(user: LearnWiseUser) {
  return `${QUIZ_PREFIX}${user.email}`;
}

export function analyticsKey(user: LearnWiseUser) {
  return `${ANALYTICS_PREFIX}${user.email}`;
}

export function createZeroActivity(totalTasks: number, totalTopics: number): LearnWiseActivity {
  return {
    completedTasks: 0,
    totalTasks,
    savedResources: 0,
    completedResources: 0,
    openedResources: 0,
    bookmarkedResources: 0,
    completedTopics: 0,
    totalTopics,
    quizzesAttempted: 0,
    averageQuizScore: 0,
    lastQuizScore: 0,
    weakArea: "",
    resourceSwitchCount: 0,
    searchTimeMinutes: 0,
    learningTimeMinutes: 0,
    incompleteCourses: 0,
    streak: 0,
    checkedTasks: [],
    recentActivity: [],
    activityHistory: [],
  };
}

export function normalizeActivity(raw: string | null, totalTasks: number, totalTopics: number): LearnWiseActivity {
  const empty = createZeroActivity(totalTasks, totalTopics);
  if (!raw) return empty;

  try {
    const parsed = JSON.parse(raw) as Partial<LearnWiseActivity>;
    return {
      ...empty,
      ...parsed,
      completedTasks: Math.max(0, Number(parsed.completedTasks ?? 0)),
      totalTasks,
      savedResources: Math.max(0, Number(parsed.savedResources ?? parsed.bookmarkedResources ?? 0)),
      completedResources: Math.max(0, Number(parsed.completedResources ?? 0)),
      openedResources: Math.max(0, Number(parsed.openedResources ?? 0)),
      bookmarkedResources: Math.max(0, Number(parsed.bookmarkedResources ?? parsed.savedResources ?? 0)),
      completedTopics: Math.max(0, Number(parsed.completedTopics ?? 0)),
      totalTopics,
      quizzesAttempted: Math.max(0, Number(parsed.quizzesAttempted ?? 0)),
      averageQuizScore: Math.max(0, Math.min(100, Number(parsed.averageQuizScore ?? 0))),
      lastQuizScore: Math.max(0, Math.min(100, Number(parsed.lastQuizScore ?? 0))),
      weakArea: typeof parsed.weakArea === "string" ? parsed.weakArea : "",
      resourceSwitchCount: Math.max(0, Number(parsed.resourceSwitchCount ?? 0)),
      searchTimeMinutes: Math.max(0, Number(parsed.searchTimeMinutes ?? 0)),
      learningTimeMinutes: Math.max(0, Number(parsed.learningTimeMinutes ?? 0)),
      incompleteCourses: Math.max(0, Number(parsed.incompleteCourses ?? 0)),
      streak: Math.max(0, Number(parsed.streak ?? 0)),
      checkedTasks: Array.isArray(parsed.checkedTasks) ? parsed.checkedTasks : [],
      recentActivity: Array.isArray(parsed.recentActivity) ? parsed.recentActivity : [],
      activityHistory: Array.isArray(parsed.activityHistory) ? parsed.activityHistory : [],
    };
  } catch {
    return empty;
  }
}

export function recordLearningEvent(user: LearnWiseUser, event: Omit<LearnWiseActivityEvent, "id" | "timestamp">) {
  const content = getPersonalizedContent(user.classLevel, user.goal);
  const activity = normalizeActivity(localStorage.getItem(activityKey(user)), content.planner.length, content.roadmap.length);
  const nextEvent: LearnWiseActivityEvent = {
    ...event,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
  };
  const next = {
    ...activity,
    activityHistory: [nextEvent, ...activity.activityHistory].slice(0, 120),
  };
  localStorage.setItem(activityKey(user), JSON.stringify(next));
  localStorage.setItem(analyticsKey(user), JSON.stringify(next.activityHistory));
  window.dispatchEvent(new Event("learnwise-activity-change"));
  return next;
}

export function initializeZeroActivity(user: LearnWiseUser) {
  const content = getPersonalizedContent(user.classLevel, user.goal);
  localStorage.setItem(activityKey(user), JSON.stringify(createZeroActivity(content.planner.length, content.roadmap.length)));
  localStorage.setItem(plannerKey(user), JSON.stringify({ completedTasks: [] }));
  localStorage.setItem(quizKey(user), JSON.stringify({ attempts: 0, averageScore: 0 }));
  localStorage.setItem(analyticsKey(user), JSON.stringify([]));
}

export function resetLearningActivity(user: LearnWiseUser) {
  Object.keys(localStorage).forEach((key) => {
    if (
      key === activityKey(user) ||
      key === plannerKey(user) ||
      key === quizKey(user) ||
      key === analyticsKey(user) ||
      key.startsWith(`learnwise_roadmap_${user.email}`) ||
      key.startsWith(`learnwise_resource_center_${user.email}`) ||
      key.startsWith(`learnwise_resources_${user.email}`) ||
      key.startsWith(`learnwise_analytics_${user.email}`)
    ) {
      localStorage.removeItem(key);
    }
  });
  initializeZeroActivity(user);
  window.dispatchEvent(new Event("learnwise-activity-change"));
}

export function saveRegisteredUser(user: Partial<LearnWiseUser> & { email: string; password?: string }) {
  const normalized = normalizeUser(user);
  const users = getAllUsers().filter((existing) => existing.email !== normalized.email);
  users.push(normalized);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(USER_KEY, JSON.stringify(normalized));
  return normalized;
}

export function getRegisteredUser(): LearnWiseUser | null {
  const sessionEmail = localStorage.getItem(SESSION_KEY);
  if (sessionEmail) return getUserByEmail(sessionEmail);

  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LearnWiseUser & Record<string, unknown>;
    const oldProgrammingGoal = ["Python", "Programming"].join(" ");
    const user = normalizeUser({
      ...parsed,
      goal: parsed.goal === oldProgrammingGoal ? "Programming Languages" : parsed.goal,
    });
    saveRegisteredUser(user);
    return user;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function startSession(email: string) {
  const user = getUserByEmail(email);
  if (user) {
    const updated = { ...user, lastLogin: nowIso() };
    saveRegisteredUser(updated);
    localStorage.setItem(USER_KEY, JSON.stringify(updated));
  }
  localStorage.setItem(SESSION_KEY, userId(email));
  window.dispatchEvent(new Event("learnwise-session-change"));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("learnwise-session-change"));
}

export function deleteAccountData() {
  const user = getRegisteredUser();
  Object.keys(localStorage).forEach((key) => {
    if (
      user &&
      (key === activityKey(user) ||
        key === plannerKey(user) ||
        key === quizKey(user) ||
        key.startsWith(`learnwise_roadmap_${user.email}`) ||
        key.startsWith(`learnwise_resource_center_${user.email}`) ||
        key.startsWith(`learnwise_resources_${user.email}`) ||
        key.startsWith(`learnwise_analytics_${user.email}`))
    ) {
      localStorage.removeItem(key);
    }
  });
  if (user) {
    localStorage.setItem(USERS_KEY, JSON.stringify(getAllUsers().filter((existing) => existing.email !== user.email)));
  }
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("learnwise-session-change"));
}

export function deleteUserByEmail(email: string) {
  const normalizedEmail = userId(email);
  Object.keys(localStorage).forEach((key) => {
    if (
      key === `${ACTIVITY_PREFIX}${normalizedEmail}` ||
      key === `${PLANNER_PREFIX}${normalizedEmail}` ||
      key === `${QUIZ_PREFIX}${normalizedEmail}` ||
      key === `${ANALYTICS_PREFIX}${normalizedEmail}` ||
      key.startsWith(`learnwise_roadmap_${normalizedEmail}`) ||
      key.startsWith(`learnwise_resource_center_${normalizedEmail}`) ||
      key.startsWith(`learnwise_resources_${normalizedEmail}`) ||
      key.startsWith(`learnwise_analytics_${normalizedEmail}`)
    ) {
      localStorage.removeItem(key);
    }
  });
  try {
    const legacyRaw = localStorage.getItem(USER_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<LearnWiseUser>;
      if (legacy.email && userId(legacy.email) === normalizedEmail) {
        localStorage.removeItem(USER_KEY);
      }
    }
  } catch {
    localStorage.removeItem(USER_KEY);
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(getAllUsers().filter((user) => user.email !== normalizedEmail)));
}

export function isLoggedIn() {
  getAllUsers();
  return Boolean(localStorage.getItem(SESSION_KEY));
}

export function useLearnWiseUser() {
  const [user, setUser] = useState<LearnWiseUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const syncUser = () => {
      getAllUsers();
      setUser(isLoggedIn() ? getRegisteredUser() : null);
      setReady(true);
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("learnwise-session-change", syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("learnwise-session-change", syncUser);
    };
  }, []);

  const content = useMemo(() => getPersonalizedContent(user?.classLevel, user?.goal), [user?.classLevel, user?.goal]);

  return { user, content, ready };
}
