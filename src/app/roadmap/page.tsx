"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpenCheck, CheckCircle2, Clock, Compass, Target } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { recordLearningEvent, type LearnWiseUser, useLearnWiseUser } from "@/lib/learnwise-client";

type RoadmapStep = {
  topic: string;
  description: string;
  resource: string;
  effort: string;
};

type RoadmapDefinition = {
  title: string;
  resources: string[];
  steps: RoadmapStep[];
};

type ActivityData = {
  completedTasks?: number;
  totalTasks?: number;
  savedResources?: number;
  completedTopics?: number;
  totalTopics?: number;
  quizzesAttempted?: number;
  averageQuizScore?: number;
  resourceSwitchCount?: number;
  searchTimeMinutes?: number;
  learningTimeMinutes?: number;
  checkedTasks?: string[];
  recentActivity?: string[];
};

const roadmapPrefix = "learnwise_roadmap_";
const activityPrefix = "learnwise_activity_";

const resourceNote = "These resources are curated to reduce information overload and guide students toward focused learning.";

const schoolExamResources = [
  "NCERT Textbook",
  "Khan Academy",
  "Chapter-wise practice worksheets",
  "Previous year question papers",
];

const roadmapCatalog: Record<string, RoadmapDefinition> = {
  "middle|Mathematics": createRoadmap("Mathematics Roadmap", [
    "Number System",
    "Algebra Basics",
    "Linear Equations",
    "Geometry",
    "Mensuration",
    "Data Handling",
    "Revision & Practice Test",
  ], [
    "NCERT Mathematics Textbook",
    "Khan Academy Mathematics",
    "BYJU'S / Vedantu practice notes",
    "Chapter-wise practice worksheets",
  ]),
  "middle|Science": createRoadmap("Science Roadmap", [
    "Physics Basics",
    "Chemistry Basics",
    "Biology Basics",
    "Diagrams & Experiments",
    "NCERT Question Practice",
    "Revision Test",
  ], [
    "NCERT Science Textbook",
    "Khan Academy Science",
    "Physics Wallah Foundation",
    "Chapter-wise worksheets",
  ]),
  "middle|Exam Preparation": createRoadmap("Exam Preparation Roadmap", [
    "Syllabus Mapping",
    "Chapter Prioritization",
    "NCERT Reading",
    "Practice Questions",
    "Previous Year Questions",
    "Practice Test",
    "Final Revision",
  ], schoolExamResources),
  "middle|Foundation Learning": createRoadmap("Foundation Learning Roadmap", [
    "Concept Diagnosis",
    "NCERT Basics",
    "Guided Examples",
    "Daily Practice",
    "Doubt Clearing",
    "Weekly Revision",
  ], schoolExamResources),
  "middle|Improve Study Consistency": createRoadmap("Study Consistency Roadmap", [
    "Study Routine Setup",
    "Small Daily Targets",
    "Distraction Control",
    "Practice Tracking",
    "Weekly Review",
    "Revision Habit",
  ], schoolExamResources),

  "senior|Mathematics": createRoadmap("Senior Mathematics Roadmap", [
    "Sets, Relations & Functions",
    "Algebra",
    "Trigonometry",
    "Calculus",
    "Coordinate Geometry",
    "Probability",
    "Board/Entrance Practice",
  ], [
    "NCERT Mathematics",
    "Khan Academy Mathematics",
    "RD Sharma / Standard Practice",
    "Previous Year Question Papers",
  ]),
  "senior|Physics": createRoadmap("Physics Roadmap", [
    "Units & Measurements",
    "Motion",
    "Laws of Motion",
    "Work, Energy & Power",
    "Electricity & Magnetism",
    "Optics",
    "Numericals & PYQs",
  ], [
    "NCERT Physics",
    "Khan Academy Physics",
    "Physics Wallah",
    "Previous Year Numericals",
  ]),
  "senior|Chemistry": createRoadmap("Chemistry Roadmap", [
    "Atomic Structure",
    "Chemical Bonding",
    "States of Matter",
    "Thermodynamics",
    "Organic Chemistry Basics",
    "Inorganic Chemistry",
    "PYQ Practice",
  ], [
    "NCERT Chemistry",
    "Khan Academy Chemistry",
    "Physics Wallah Chemistry",
    "Chapter-wise PYQs",
  ]),
  "senior|Biology": createRoadmap("Biology Roadmap", [
    "Cell Biology",
    "Plant Physiology",
    "Human Physiology",
    "Genetics",
    "Evolution",
    "Ecology",
    "Diagrams & NCERT Revision",
  ], [
    "NCERT Biology",
    "Khan Academy Biology",
    "Biology diagrams practice",
    "PYQ practice",
  ]),
  "senior|Computer Science": createRoadmap("Computer Science Roadmap", [
    "Programming Basics",
    "Python / C++ Basics",
    "Data Types & Control Flow",
    "Functions",
    "File Handling",
    "SQL Basics",
    "Mini Project",
  ], [
    "NCERT Computer Science",
    "W3Schools Python",
    "Programiz",
    "Practice coding problems",
  ]),
  "senior|Board Exam Preparation": createRoadmap("Board Exam Preparation Roadmap", [
    "Syllabus Blueprint",
    "NCERT Line-by-Line Revision",
    "Chapter Notes",
    "Answer Writing Practice",
    "Sample Papers",
    "Previous Year Papers",
    "Final Revision Plan",
  ], schoolExamResources),
  "senior|Entrance Exam Preparation": createRoadmap("Entrance Exam Preparation Roadmap", [
    "Concept Revision",
    "Formula Sheet",
    "Topic-wise MCQs",
    "Speed Practice",
    "Practice Test Analysis",
    "Previous Year Papers",
    "Final Accuracy Review",
  ], schoolExamResources),

  "ug|Data Structures and Algorithms": createRoadmap("Data Structures and Algorithms Roadmap", [
    "Arrays",
    "Strings",
    "Linked List",
    "Stack & Queue",
    "Trees",
    "Graphs",
    "Dynamic Programming",
    "Interview Practice",
  ], [
    "GeeksforGeeks DSA",
    "LeetCode Practice",
    "NeetCode Roadmap",
    "Abdul Bari DSA Videos",
  ]),
  "ug|Web Development": createRoadmap("Web Development Roadmap", [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Next.js",
    "Backend Basics",
    "Portfolio Project",
  ], [
    "MDN Web Docs",
    "freeCodeCamp Web Development",
    "W3Schools",
    "React Official Docs",
  ]),
  "ug|Programming Languages": createRoadmap("Programming Languages Roadmap", [
    "Programming Fundamentals",
    "C Programming",
    "C++",
    "Java",
    "Python Basics",
    "Problem Solving",
    "Mini Coding Project",
  ], [
    "Programiz",
    "W3Schools",
    "GeeksforGeeks",
    "HackerRank Practice",
  ]),
  "ug|DBMS": createRoadmap("DBMS Roadmap", [
    "DBMS Basics",
    "ER Model",
    "Relational Model",
    "SQL Basics",
    "Joins",
    "Normalization",
    "Transactions",
    "Mini Database Project",
  ], [
    "TutorialsPoint DBMS",
    "GeeksforGeeks DBMS",
    "W3Schools SQL",
    "SQLBolt",
  ]),
  "ug|Placement Preparation": createRoadmap("Placement Preparation Roadmap", [
    "Aptitude",
    "Verbal Ability",
    "Reasoning",
    "DSA Basics",
    "SQL",
    "Resume Projects",
    "Interview Practice",
  ], [
    "IndiaBIX Aptitude",
    "GeeksforGeeks Placement Prep",
    "LeetCode Easy/Medium",
    "InterviewBit",
  ]),
  "ug|AI/ML Basics": createRoadmap("AI/ML Basics Roadmap", [
    "Python Basics",
    "NumPy",
    "Pandas",
    "Data Visualization",
    "Machine Learning Basics",
    "Regression",
    "Classification",
    "Mini ML Project",
  ], [
    "Kaggle Learn",
    "Google Machine Learning Crash Course",
    "Scikit-learn Tutorials",
    "freeCodeCamp ML Videos",
  ]),
  "ug|Project Building": createRoadmap("Project Building Roadmap", [
    "Problem Selection",
    "Requirement Analysis",
    "UI Design",
    "Frontend Development",
    "Backend Development",
    "Database Integration",
    "Deployment",
  ], [
    "GitHub Projects",
    "freeCodeCamp",
    "Vercel Docs",
    "MongoDB Docs",
  ]),

  "pg|Advanced DSA": createRoadmap("Advanced DSA Roadmap", [
    "Recursion",
    "Trees",
    "Graph Algorithms",
    "Dynamic Programming",
    "Greedy Algorithms",
    "System Design Basics",
    "Interview Problems",
  ], [
    "CP-Algorithms",
    "LeetCode Hard Practice",
    "GeeksforGeeks Advanced DSA",
    "NeetCode Advanced Roadmap",
  ]),
  "pg|Full Stack Development": createRoadmap("Full Stack Development Roadmap", [
    "Advanced JavaScript",
    "React / Next.js",
    "Node.js",
    "Express.js",
    "Database Integration",
    "Authentication",
    "Full Stack Project Deployment",
  ], [
    "MDN JavaScript",
    "Next.js Docs",
    "Node.js Docs",
    "Vercel Deployment Docs",
  ]),
  "pg|Data Science": createRoadmap("Data Science Roadmap", [
    "Python",
    "NumPy & Pandas",
    "Data Cleaning",
    "Visualization",
    "Statistics",
    "Machine Learning",
    "Capstone Project",
  ], [
    "Kaggle Learn",
    "Pandas Documentation",
    "StatQuest",
    "Scikit-learn Tutorials",
  ]),
  "pg|AI/ML": createRoadmap("AI/ML Roadmap", [
    "Python for ML",
    "Linear Algebra Basics",
    "Supervised Learning",
    "Unsupervised Learning",
    "Model Evaluation",
    "Deep Learning Basics",
    "AI Mini Project",
  ], [
    "Google Machine Learning Crash Course",
    "Kaggle Learn",
    "Scikit-learn Tutorials",
    "DeepLearning.AI Course Notes",
  ]),
  "pg|Research / Thesis Preparation": createRoadmap("Research / Thesis Preparation Roadmap", [
    "Research Topic Selection",
    "Literature Review",
    "Problem Gap Identification",
    "Methodology",
    "Experiment / Survey Design",
    "Paper Writing",
    "Final Report",
  ], [
    "Google Scholar",
    "IEEE Xplore",
    "ResearchGate",
    "Purdue OWL Research Writing",
  ]),
  "pg|Placement Preparation": createRoadmap("PG Placement Preparation Roadmap", [
    "Core CS Concepts",
    "DSA",
    "Aptitude",
    "System Design Basics",
    "Resume Building",
    "Interview Practice",
    "Project Explanation Practice",
  ], [
    "GeeksforGeeks Placement Prep",
    "LeetCode Practice",
    "IndiaBIX Aptitude",
    "InterviewBit",
  ]),
};

function createRoadmap(title: string, topics: string[], resources: string[]): RoadmapDefinition {
  return {
    title,
    resources,
    steps: topics.map((topic, index) => ({
      topic,
      description: descriptionFor(topic, index),
      resource: resources[index % resources.length],
      effort: effortFor(index, topics.length),
    })),
  };
}

function descriptionFor(topic: string, index: number) {
  if (index === 0) return `Build a clear foundation in ${topic} before opening advanced resources.`;
  if (topic.toLowerCase().includes("project")) return `Apply previous concepts through a focused ${topic.toLowerCase()} with measurable output.`;
  if (topic.toLowerCase().includes("revision") || topic.includes("PYQ")) return `Use ${topic} to consolidate learning and identify weak areas.`;
  return `Practice ${topic} with one trusted resource and short active-recall tasks.`;
}

function effortFor(index: number, total: number) {
  if (index === 0) return "1-2 focused sessions";
  if (index >= total - 2) return "3-4 focused sessions";
  return "2-3 focused sessions";
}

function levelKey(classLevel: string) {
  if (["Class 8", "Class 9", "Class 10"].includes(classLevel)) return "middle";
  if (["Class 11", "Class 12"].includes(classLevel)) return "senior";
  if (classLevel === "PG / Postgraduate") return "pg";
  return "ug";
}

function getRoadmapForUser(user: LearnWiseUser | null) {
  const classLevel = user?.classLevel ?? "UG / Undergraduate";
  const goal = user?.goal ?? "Data Structures and Algorithms";
  const key = `${levelKey(classLevel)}|${goal}`;

  return roadmapCatalog[key] ?? createRoadmap(`${goal} Roadmap`, [
    "Goal Clarity",
    "Core Concepts",
    "Guided Practice",
    "Revision",
    "Assessment",
    "Final Review",
  ], [
    "NCERT / Official Notes",
    "Khan Academy",
    "GeeksforGeeks",
    "Chapter-wise practice worksheets",
  ]);
}

function storageSafe(value: string) {
  return value.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
}

function roadmapKey(user: LearnWiseUser, roadmapTitle: string) {
  return `${roadmapPrefix}${user.email}_${storageSafe(user.classLevel)}_${storageSafe(user.goal)}_${storageSafe(roadmapTitle)}`;
}

function activityKey(user: LearnWiseUser) {
  return `${activityPrefix}${user.email}`;
}

function getStatus(index: number, completed: string[], steps: RoadmapStep[]) {
  if (completed.includes(steps[index].topic)) return "Completed";
  const nextIndex = steps.findIndex((step) => !completed.includes(step.topic));
  return index === nextIndex ? "In Progress" : "Not Started";
}

function statusVariant(status: string) {
  if (status === "Completed") return "default";
  if (status === "In Progress") return "secondary";
  return "outline";
}

function readCompletedTopics(key: string) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as { completedTopics?: string[] };
    return Array.isArray(parsed.completedTopics) ? parsed.completedTopics.filter((item) => typeof item === "string") : [];
  } catch {
    localStorage.removeItem(key);
    return [];
  }
}

function updateDashboardActivity(user: LearnWiseUser, roadmap: RoadmapDefinition, completedTopics: string[], topic: string) {
  const key = activityKey(user);
  const raw = localStorage.getItem(key);
  const previous = raw ? (JSON.parse(raw) as ActivityData) : {};
  const recentActivity = previous.recentActivity ?? [];

  const next: ActivityData = {
    ...previous,
    completedTopics: completedTopics.length,
    totalTopics: roadmap.steps.length,
    learningTimeMinutes: (previous.learningTimeMinutes ?? 0) + 20,
    recentActivity: [`Completed roadmap topic: ${topic}`, ...recentActivity.filter((item) => item !== `Completed roadmap topic: ${topic}`)].slice(0, 6),
  };

  localStorage.setItem(key, JSON.stringify(next));
}

export default function RoadmapPage() {
  const { user, ready } = useLearnWiseUser();
  const roadmap = useMemo(() => getRoadmapForUser(user), [user]);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);

  useEffect(() => {
    if (!ready || !user) return;
    const key = roadmapKey(user, roadmap.title);
    const savedTopics = readCompletedTopics(key).filter((topic) => roadmap.steps.some((step) => step.topic === topic));
    queueMicrotask(() => setCompletedTopics(savedTopics));
  }, [ready, roadmap, user]);

  const completedCount = completedTopics.length;
  const progress = Math.round((completedCount / Math.max(roadmap.steps.length, 1)) * 100);
  const nextTopic = roadmap.steps.find((step) => !completedTopics.includes(step.topic))?.topic ?? "Roadmap completed";

  function markComplete(topic: string) {
    if (!user || completedTopics.includes(topic)) return;

    const nextCompleted = [...completedTopics, topic];
    const key = roadmapKey(user, roadmap.title);

    localStorage.setItem(
      key,
      JSON.stringify({
        classLevel: user.classLevel,
        goal: user.goal,
        roadmapTitle: roadmap.title,
        completedTopics: nextCompleted,
        updatedAt: new Date().toISOString(),
      }),
    );
    updateDashboardActivity(user, roadmap, nextCompleted, topic);
    recordLearningEvent(user, { type: "roadmap", label: `Completed roadmap topic: ${topic}`, minutes: 20 });
    setCompletedTopics(nextCompleted);
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Personalized Learning Roadmap"
        title={roadmap.title}
        description={`${user?.classLevel ?? "Academic level"} - ${user?.goal ?? "Selected goal"} learning path with trusted resources and saved progress.`}
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_0.85fr]">
        <Card className="animate-rise">
          <CardHeader>
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <CardTitle>Overall progress</CardTitle>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {completedCount} completed steps out of {roadmap.steps.length}. Next recommended topic: {nextTopic}.
                </p>
              </div>
              <Badge variant="secondary">{progress}% complete</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={progress} />
            <div className="mt-4 grid gap-3 text-sm md:grid-cols-3">
              <div className="rounded-md border p-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="size-4" />
                  Completed
                </div>
                <p className="mt-1 text-2xl font-semibold">{completedCount}</p>
              </div>
              <div className="rounded-md border p-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Compass className="size-4" />
                  Total steps
                </div>
                <p className="mt-1 text-2xl font-semibold">{roadmap.steps.length}</p>
              </div>
              <div className="rounded-md border p-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Target className="size-4" />
                  Next topic
                </div>
                <p className="mt-1 font-semibold">{nextTopic}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-rise">
          <CardHeader>
            <CardTitle>Trusted resources</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="rounded-md border bg-muted/35 p-3 text-sm leading-6 text-muted-foreground">{resourceNote}</p>
            <div className="grid gap-2">
              {roadmap.resources.map((resource) => (
                <div key={resource} className="flex items-center gap-2 rounded-md border p-3 text-sm">
                  <BookOpenCheck className="size-4 text-primary" />
                  <span>{resource}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Roadmap steps</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {roadmap.steps.map((step, index) => {
            const status = getStatus(index, completedTopics, roadmap.steps);

            return (
              <div key={step.topic} className="grid gap-4 rounded-md border p-4 lg:grid-cols-[90px_1fr_180px] lg:items-center">
                <div>
                  <Badge variant="outline">Step {index + 1}</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{step.topic}</h2>
                    <Badge variant={statusVariant(status)}>{status}</Badge>
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{step.description}</p>
                  <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                    <div className="flex items-center gap-2 rounded-md bg-muted/35 p-2">
                      <BookOpenCheck className="size-4" />
                      Recommended resource: {step.resource}
                    </div>
                    <div className="flex items-center gap-2 rounded-md bg-muted/35 p-2">
                      <Clock className="size-4" />
                      Estimated effort: {step.effort}
                    </div>
                  </div>
                </div>
                <Button disabled={status === "Completed"} onClick={() => markComplete(step.topic)} className="w-full">
                  {status === "Completed" ? "Completed" : "Mark as Complete"}
                </Button>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </AppShell>
  );
}
