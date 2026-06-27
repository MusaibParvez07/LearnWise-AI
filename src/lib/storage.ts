"use client";

import {
  activityKey,
  analyticsKey,
  plannerKey,
  quizKey,
  type LearnWiseActivity,
  type LearnWiseUser,
} from "@/lib/learnwise-client";

const ROADMAP_PREFIX = "learnwise_roadmap_";

function storageAvailable() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function safeGet<T>(key: string, fallback: T): T {
  if (!storageAvailable()) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeSet<T>(key: string, value: T) {
  if (!storageAvailable()) return false;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemove(key: string) {
  if (!storageAvailable()) return false;

  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function getCurrentUser() {
  return safeGet<LearnWiseUser | null>("learnwise_user", null);
}

export function getUserActivity<T = LearnWiseActivity | null>(email: string, fallback = null as T) {
  return safeGet<T>(`learnwise_activity_${email}`, fallback);
}

export function setUserActivity(email: string, data: unknown) {
  return safeSet(`learnwise_activity_${email}`, data);
}

export function getUserRoadmap<T = unknown>(email: string, fallback = null as T) {
  return safeGet<T>(`${ROADMAP_PREFIX}${email}`, fallback);
}

export function setUserRoadmap(email: string, data: unknown) {
  return safeSet(`${ROADMAP_PREFIX}${email}`, data);
}

export function getUserQuiz<T = unknown>(email: string, fallback = null as T) {
  return safeGet<T>(`learnwise_quiz_${email}`, fallback);
}

export function setUserQuiz(email: string, data: unknown) {
  return safeSet(`learnwise_quiz_${email}`, data);
}

export function getUserAnalytics<T = unknown>(email: string, fallback = null as T) {
  return safeGet<T>(`learnwise_analytics_${email}`, fallback);
}

export function setUserAnalytics(email: string, data: unknown) {
  return safeSet(`learnwise_analytics_${email}`, data);
}

export function getUserPlanner<T = unknown>(email: string, fallback = null as T) {
  return safeGet<T>(`learnwise_planner_${email}`, fallback);
}

export function setUserPlanner(email: string, data: unknown) {
  return safeSet(`learnwise_planner_${email}`, data);
}

export function getStoredActivity(user: LearnWiseUser, fallback: LearnWiseActivity) {
  return safeGet<LearnWiseActivity>(activityKey(user), fallback);
}

export function setStoredActivity(user: LearnWiseUser, data: LearnWiseActivity) {
  return safeSet(activityKey(user), data);
}

export function getStoredQuiz<T>(user: LearnWiseUser, fallback: T) {
  return safeGet<T>(quizKey(user), fallback);
}

export function setStoredQuiz(user: LearnWiseUser, data: unknown) {
  return safeSet(quizKey(user), data);
}

export function getStoredAnalytics<T>(user: LearnWiseUser, fallback: T) {
  return safeGet<T>(analyticsKey(user), fallback);
}

export function setStoredAnalytics(user: LearnWiseUser, data: unknown) {
  return safeSet(analyticsKey(user), data);
}

export function getStoredPlanner<T>(user: LearnWiseUser, fallback: T) {
  return safeGet<T>(plannerKey(user), fallback);
}

export function setStoredPlanner(user: LearnWiseUser, data: unknown) {
  return safeSet(plannerKey(user), data);
}
