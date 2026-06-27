import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Compass,
  Gauge,
  Home,
  Lightbulb,
  Shield,
  Target,
} from "lucide-react";

export const navGroups = [
  {
    label: "Student",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: Home },
      { href: "/overload", label: "Overload Score", icon: Gauge },
      { href: "/roadmap", label: "Roadmap", icon: Compass },
      { href: "/resources", label: "Smart Resource Center", icon: BookOpen },
      { href: "/planner", label: "Study Planner", icon: CalendarDays },
      { href: "/progress", label: "Progress", icon: BarChart3 },
      { href: "/analytics", label: "Weekly Analytics", icon: Target },
      { href: "/quiz", label: "Quiz", icon: ClipboardCheck },
      { href: "/reminders", label: "Reminders", icon: Bell },
      { href: "/admin", label: "Admin Portal", icon: Shield, adminOnly: true },
    ],
  },
  {
    label: "Platform",
    items: [
      { href: "/design-thinking", label: "DTL Flow", icon: Lightbulb },
    ],
  },
];

export const student = {
  name: "Aarav Mehta",
  grade: "Grade 10",
  focus: "Reduce overload, choose next best action",
  weeklyProgress: 72,
  streak: 9,
  overloadScore: 34,
  nextSession: "DSA practice block at 5:30 PM",
};

export const roadmap = [
  { phase: "Clarify", title: "Separate urgent skills from saved content", status: "Complete", progress: 100, detail: "Sorted 86 saved resources into DSA, Web Development, Python, DBMS, and Placement lanes." },
  { phase: "Focus", title: "Complete arrays and hashing practice", status: "In progress", progress: 68, detail: "One concept video, one article, and one practice set before opening another playlist." },
  { phase: "Build", title: "Ship a responsive React project", status: "Next", progress: 34, detail: "Use a curated mini project to connect HTML, Tailwind, React state, and deployment basics." },
  { phase: "Prepare", title: "Placement revision sprint", status: "Planned", progress: 18, detail: "Mix aptitude, DBMS fundamentals, DSA revision, and interview reflection into short blocks." },
];

export const resources = [
  { title: "DSA arrays and hashing starter", type: "Video", minutes: 16, fit: 96, reason: "Matches the current roadmap step and avoids opening a full playlist." },
  { title: "React component patterns practice", type: "Practice", minutes: 28, fit: 88, reason: "Turns Web Development notes into one focused implementation block." },
  { title: "Python file handling quick guide", type: "Article", minutes: 10, fit: 84, reason: "Keeps Python revision short before moving to a mini project." },
  { title: "DBMS joins self-check", type: "Quiz", minutes: 18, fit: 90, reason: "Converts saved DBMS notes into measurable recall." },
];

export const overloadMetrics = {
  totalResources: 86,
  incompleteCourses: 11,
  searchTime: "7.5 hrs",
  learningTime: "4.2 hrs",
  switchingFrequency: "18 switches/week",
  score: student.overloadScore,
  status: "Medium",
  suggestions: [
    "Keep only one active video, one article, one practice set, and one mini project per skill topic.",
    "Use a 10-minute search limit before every learning block.",
    "Finish one DSA or Web Development task before saving new resources.",
    "Archive duplicate placement playlists and follow the roadmap as the source of truth.",
  ],
};

export const learningRoadmaps = [
  {
    title: "DSA Roadmap",
    description: "Build interview-ready problem solving without jumping between too many playlists.",
    progress: 62,
    steps: [
      { title: "Arrays and hashing", status: "Complete", progress: 100, resource: "DSA arrays and hashing starter" },
      { title: "Two pointers and sliding window", status: "In progress", progress: 64, resource: "Pattern-based practice set" },
      { title: "Stacks, queues, and recursion", status: "Next", progress: 24, resource: "Recursion visual guide" },
      { title: "Trees, graphs, and revision", status: "Planned", progress: 10, resource: "Placement DSA revision sheet" },
    ],
  },
  {
    title: "Web Development Roadmap",
    description: "Move from fundamentals to a polished project with fewer, stronger references.",
    progress: 54,
    steps: [
      { title: "HTML, CSS, and responsive layout", status: "Complete", progress: 100, resource: "Responsive layout checklist" },
      { title: "JavaScript DOM and async basics", status: "In progress", progress: 58, resource: "JS essentials article" },
      { title: "React components and state", status: "Next", progress: 30, resource: "React component patterns practice" },
      { title: "Mini project and deployment", status: "Planned", progress: 8, resource: "Portfolio task tracker mini project" },
    ],
  },
  {
    title: "Placement Preparation Roadmap",
    description: "Coordinate aptitude, DBMS, DSA, and interview practice into one weekly path.",
    progress: 47,
    steps: [
      { title: "Aptitude baseline and weak areas", status: "Complete", progress: 100, resource: "Aptitude diagnostic set" },
      { title: "DBMS joins and normalization", status: "In progress", progress: 52, resource: "DBMS joins self-check" },
      { title: "Python revision for coding rounds", status: "Next", progress: 28, resource: "Python file handling quick guide" },
      { title: "Practice interview review loop", status: "Planned", progress: 8, resource: "STAR answer planning template" },
    ],
  },
];

export const curatedResources = [
  {
    topic: "Data Structures and Algorithms",
    items: [
      { kind: "Best video", title: "Arrays and hashing in one focused session", detail: "16 min" },
      { kind: "Best article", title: "Two pointer patterns cheat sheet", detail: "8 min read" },
      { kind: "Practice resource", title: "10 pattern-based array problems", detail: "30 min" },
      { kind: "Mini project", title: "Problem tracker with difficulty tags", detail: "React + local storage" },
    ],
  },
  {
    topic: "Web Development",
    items: [
      { kind: "Best video", title: "React state and props essentials", detail: "18 min" },
      { kind: "Best article", title: "Responsive layout checklist", detail: "7 min read" },
      { kind: "Practice resource", title: "Build three reusable UI components", detail: "35 min" },
      { kind: "Mini project", title: "Personal portfolio task tracker", detail: "Next.js + Tailwind" },
    ],
  },
  {
    topic: "Python",
    items: [
      { kind: "Best video", title: "Python functions and files recap", detail: "14 min" },
      { kind: "Best article", title: "List, dict, and file handling guide", detail: "9 min read" },
      { kind: "Practice resource", title: "20 Python basics interview drills", detail: "25 min" },
      { kind: "Mini project", title: "Command-line expense analyzer", detail: "Python only" },
    ],
  },
  {
    topic: "Database Management",
    items: [
      { kind: "Best video", title: "SQL joins explained with examples", detail: "12 min" },
      { kind: "Best article", title: "Normalization quick reference", detail: "6 min read" },
      { kind: "Practice resource", title: "Join queries and schema design set", detail: "30 min" },
      { kind: "Mini project", title: "Student course database schema", detail: "SQL design" },
    ],
  },
  {
    topic: "Placement Preparation",
    items: [
      { kind: "Best video", title: "How to structure coding interview prep", detail: "15 min" },
      { kind: "Best article", title: "Resume and project explanation checklist", detail: "8 min read" },
      { kind: "Practice resource", title: "Aptitude and DSA mixed sprint", detail: "40 min" },
      { kind: "Mini project", title: "Interview answer review board", detail: "Structured response tracker" },
    ],
  },
];

export const classLevelOptions = [
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
  "UG / Undergraduate",
  "PG / Postgraduate",
] as const;

export type ClassLevel = (typeof classLevelOptions)[number];
export type LearningGoal = string;

const middleSchoolGoals = ["Mathematics", "Science", "Exam Preparation", "Foundation Learning", "Improve Study Consistency"] as const;
const seniorSchoolGoals = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Board Exam Preparation",
  "Entrance Exam Preparation",
  "Computer Science",
] as const;
const undergraduateGoals = [
  "Data Structures and Algorithms",
  "Web Development",
  "Programming Languages",
  "DBMS",
  "Placement Preparation",
  "AI/ML Basics",
  "Project Building",
] as const;
const postgraduateGoals = [
  "Advanced DSA",
  "Full Stack Development",
  "Data Science",
  "AI/ML",
  "Research / Thesis Preparation",
  "Placement Preparation",
] as const;

export const goalOptionsByClassLevel: Record<ClassLevel, readonly string[]> = {
  "Class 8": middleSchoolGoals,
  "Class 9": middleSchoolGoals,
  "Class 10": middleSchoolGoals,
  "Class 11": seniorSchoolGoals,
  "Class 12": seniorSchoolGoals,
  "UG / Undergraduate": undergraduateGoals,
  "PG / Postgraduate": postgraduateGoals,
};

export const goalOptions = [...new Set(Object.values(goalOptionsByClassLevel).flat())];

export function getGoalsForClassLevel(classLevel: string) {
  return goalOptionsByClassLevel[classLevel as ClassLevel] ?? middleSchoolGoals;
}

export type GoalContent = {
  roadmap: Array<{ title: string; status: string; progress: number; resource: string }>;
  resources: {
    topic: string;
    items: Array<{ kind: string; title: string; detail: string }>;
  };
  planner: Array<{ time: string; task: string; energy: string; done: boolean }>;
  subjects: Array<{ name: string; progress: number; confidence: number; hours: number }>;
  quiz: Array<{ question: string; answer: string }>;
};

function getRoadmapTitles(classLevel: string, goal: string) {
  const key = `${classLevel}|${goal}`;
  const roadmaps: Record<string, string[]> = {
    "Class 8|Mathematics": ["Number System", "Algebra Basics", "Geometry", "Mensuration", "Practice Tests"],
    "Class 9|Mathematics": ["Number System", "Algebra Basics", "Geometry", "Mensuration", "Practice Tests"],
    "Class 10|Mathematics": ["Number System", "Algebra Basics", "Geometry", "Mensuration", "Practice Tests"],
    "Class 8|Science": ["Physics Basics", "Chemistry Basics", "Biology Basics", "Experiments", "Revision"],
    "Class 9|Science": ["Physics Basics", "Chemistry Basics", "Biology Basics", "Experiments", "Revision"],
    "Class 10|Science": ["Physics Basics", "Chemistry Basics", "Biology Basics", "Experiments", "Revision"],
    "Class 11|Physics": ["Units & Measurements", "Motion", "Laws of Motion", "Work & Energy", "Electricity"],
    "Class 12|Physics": ["Units & Measurements", "Motion", "Laws of Motion", "Work & Energy", "Electricity"],
    "Class 11|Chemistry": ["Atomic Structure", "Chemical Bonding", "States of Matter", "Organic Basics", "Practice"],
    "Class 12|Chemistry": ["Atomic Structure", "Chemical Bonding", "States of Matter", "Organic Basics", "Practice"],
    "UG / Undergraduate|Data Structures and Algorithms": ["Arrays", "Strings", "Linked List", "Stack & Queue", "Trees", "Graphs"],
    "UG / Undergraduate|Web Development": ["HTML", "CSS", "JavaScript", "React", "Next.js", "Portfolio Project"],
    "PG / Postgraduate|AI/ML": ["Python", "NumPy/Pandas", "ML Basics", "Regression", "Classification", "Model Evaluation"],
  };

  if (roadmaps[key]) {
    return roadmaps[key];
  }

  const commonRoadmaps: Record<string, string[]> = {
    "Exam Preparation": ["Syllabus Mapping", "Important Concepts", "Practice Questions", "Timed Tests", "Revision"],
    "Foundation Learning": ["Concept Basics", "Guided Examples", "Daily Practice", "Doubt Review", "Weekly Recap"],
    "Improve Study Consistency": ["Study Routine", "Small Daily Tasks", "Progress Check", "Reflection", "Habit Review"],
    "Mathematics": ["Core Concepts", "Formula Practice", "Problem Solving", "Mixed Practice", "Practice Tests"],
    "Biology": ["Cell Biology", "Plant Systems", "Human Physiology", "Diagrams", "Practice"],
    "Board Exam Preparation": ["Syllabus Plan", "Chapter Revision", "Writing Practice", "Sample Papers", "Final Revision"],
    "Entrance Exam Preparation": ["Concept Review", "MCQ Practice", "Speed Drills", "Timed Tests", "Error Analysis"],
    "Computer Science": ["Programming Basics", "Data Handling", "Algorithms", "Practice Programs", "Mini Project"],
    "Programming Languages": ["Programming Fundamentals", "C Programming", "C++", "Java", "Python Basics", "Problem Solving"],
    DBMS: ["ER Model", "SQL Basics", "Joins", "Normalization", "Transactions", "Mini Project"],
    "Placement Preparation": ["Aptitude", "DSA Basics", "SQL", "Projects", "Practice Interviews", "Resume"],
    "AI/ML Basics": ["Python", "NumPy/Pandas", "ML Basics", "Regression", "Classification", "Mini Project"],
    "Project Building": ["Problem Selection", "Feature Planning", "UI/API Build", "Testing", "Deployment", "Presentation"],
    "Advanced DSA": ["Complexity Analysis", "Recursion", "Dynamic Programming", "Graphs", "Greedy", "Advanced Practice"],
    "Full Stack Development": ["Frontend Architecture", "Backend APIs", "Database Design", "Authentication", "Deployment", "Capstone"],
    "Data Science": ["Python", "Data Cleaning", "EDA", "Visualization", "Modeling", "Case Study"],
    "AI/ML": ["Python", "NumPy/Pandas", "ML Basics", "Regression", "Classification", "Model Evaluation"],
    "Research / Thesis Preparation": ["Research Problem", "Literature Review", "Methodology", "Experiment Plan", "Writing", "Review"],
  };

  return commonRoadmaps[goal] ?? ["Goal Clarity", "Concept Basics", "Practice", "Mini Activity", "Review"];
}

function buildGoalContent(classLevel: string, goal: string): GoalContent {
  const titles = getRoadmapTitles(classLevel, goal);
  const progress = [100, 72, 48, 24, 12, 6];
  const statuses = ["Complete", "In progress", "Next", "Planned", "Planned", "Planned"];
  const firstTask = titles[1] ?? titles[0];
  const activityLabel = classLevel.startsWith("Class") ? "mini activity" : "mini project";

  if (goal === "Programming Languages") {
    return {
      roadmap: titles.map((title, index) => ({
        title,
        status: statuses[index] ?? "Planned",
        progress: progress[index] ?? 5,
        resource: `${title} programming practice`,
      })),
      resources: {
        topic: "Programming Languages",
        items: [
          { kind: "Best video", title: "Programming fundamentals with C, C++, Java, and Python examples", detail: "18 min" },
          { kind: "Best article/notes", title: "Syntax and logic notes for beginner programmers", detail: "9 min read" },
          { kind: "Practice set", title: "Variables, loops, functions, and arrays drill set", detail: "35 min" },
          { kind: "Mini coding project", title: "Build a menu-driven student marks calculator", detail: "C/C++/Java/Python" },
        ],
      },
      planner: [
        { time: "4:00 PM", task: "Review programming fundamentals", energy: "Low", done: true },
        { time: "4:30 PM", task: "Write C programs for loops and arrays", energy: "High", done: false },
        { time: "5:30 PM", task: "Compare C++, Java, and Python syntax", energy: "Medium", done: false },
        { time: "6:15 PM", task: "Solve five logic-building problems", energy: "Recovery", done: false },
      ],
      subjects: [
        { name: "Programming Fundamentals", progress: 86, confidence: 78, hours: 3.5 },
        { name: "C Programming", progress: 66, confidence: 62, hours: 3 },
        { name: "C++", progress: 44, confidence: 50, hours: 2 },
        { name: "Java", progress: 28, confidence: 38, hours: 1.5 },
        { name: "Python Basics", progress: 22, confidence: 42, hours: 1.5 },
      ],
      quiz: [
        { question: "Which concept is common across C, C++, Java, and Python?", answer: "Variables, conditions, loops, functions, and problem-solving logic." },
        { question: "What is the best way to reduce overload while learning languages?", answer: "Practice the same logic problem in one language first, then compare syntax across others." },
        { question: "What should a beginner mini coding project include?", answer: "Input, calculations, conditions, loops, functions, and clear output." },
      ],
    };
  }

  return {
    roadmap: titles.map((title, index) => ({
      title,
      status: statuses[index] ?? "Planned",
      progress: progress[index] ?? 5,
      resource: `${title} focused ${index < 2 ? "guide" : "practice set"}`,
    })),
    resources: {
      topic: goal,
      items: [
        { kind: "Best video", title: `${goal} essentials in one focused session`, detail: "15 min" },
        { kind: "Best article/notes", title: `${goal} concise notes for ${classLevel}`, detail: "8 min read" },
        { kind: "Practice set", title: `${firstTask} practice set`, detail: "30 min" },
        { kind: "Mini activity/project", title: `${goal} ${activityLabel}`, detail: classLevel.startsWith("Class") ? "Worksheet + reflection" : "Build + reflection" },
      ],
    },
    planner: [
      { time: "4:00 PM", task: `Review ${titles[0]} notes`, energy: "Low", done: true },
      { time: "4:30 PM", task: `Practice ${firstTask}`, energy: "High", done: false },
      { time: "5:30 PM", task: `Watch one ${goal} focused video`, energy: "Medium", done: false },
      { time: "6:15 PM", task: `Reflect on today's ${goal} progress`, energy: "Recovery", done: false },
    ],
    subjects: titles.slice(0, 4).map((title, index) => ({
      name: title,
      progress: [86, 66, 44, 28][index],
      confidence: [78, 62, 50, 38][index],
      hours: [3.5, 3, 2, 1.5][index],
    })),
    quiz: [
      { question: `What is the best next step for ${goal}?`, answer: `Continue with ${firstTask} before opening new resources.` },
      { question: `Which habit reduces information overload in ${goal}?`, answer: "Use the roadmap and finish one curated practice task before saving more content." },
      { question: `How should you track ${goal} progress?`, answer: "Compare completion, confidence, and one reflection note after each study block." },
    ],
  };
}

export function getPersonalizedContent(classLevel = "Class 10", goal = "Mathematics") {
  const goals = getGoalsForClassLevel(classLevel);
  const safeGoal = goals.includes(goal) ? goal : goals[0];
  return buildGoalContent(classLevel, safeGoal);
}

export const planner = [
  { time: "4:00 PM", task: "Reset inbox and choose top 3 resources", energy: "Low", done: true },
  { time: "4:25 PM", task: "DSA arrays and hashing practice", energy: "High", done: true },
  { time: "5:30 PM", task: "React component patterns", energy: "Medium", done: false },
  { time: "6:10 PM", task: "Break and reflection note", energy: "Recovery", done: false },
  { time: "7:00 PM", task: "DBMS joins recall", energy: "Low", done: false },
];

export const subjects = [
  { name: "Data Structures and Algorithms", progress: 76, confidence: 71, hours: 5.5 },
  { name: "Web Development", progress: 64, confidence: 58, hours: 4.0 },
  { name: "Python", progress: 82, confidence: 79, hours: 2.5 },
  { name: "Database Management", progress: 69, confidence: 73, hours: 3.0 },
  { name: "Placement Preparation", progress: 57, confidence: 61, hours: 3.5 },
];

export const weeklyAnalytics = [
  { day: "Mon", focus: 72, overload: 46 },
  { day: "Tue", focus: 64, overload: 51 },
  { day: "Wed", focus: 78, overload: 39 },
  { day: "Thu", focus: 84, overload: 31 },
  { day: "Fri", focus: 70, overload: 34 },
  { day: "Sat", focus: 62, overload: 48 },
  { day: "Sun", focus: 76, overload: 36 },
];

export const quizQuestions = [
  { question: "What should Aarav do when three resources seem equally useful?", answer: "Pick the shortest resource that matches the current learning objective." },
  { question: "Which signal suggests information overload?", answer: "Saving many resources but completing few of them." },
  { question: "What is the best next action after a difficult study block?", answer: "Write a brief reflection and schedule one focused revision." },
];

export const reminders = [
  { title: "Spaced revision: DSA arrays", due: "Today, 8:15 PM", priority: "High" },
  { title: "React state mistakes", due: "Tomorrow, 6:00 PM", priority: "Medium" },
  { title: "DBMS joins recall", due: "Saturday, 10:30 AM", priority: "Low" },
];

export const designThinking = [
  { stage: "Empathize", insight: "User interviews with students, teachers/professors, parents, and content providers were considered during research. A Google Form survey was shared among students, and the key pain points identified were confusion, too many resources, reduced productivity, and frequent switching." },
  { stage: "Define", insight: "Problem Statement: Information Overload in Digital Learning Environments Affecting Student Decision-Making and Productivity. Root causes include excessive content, lack of guidance, unstructured learning, and poor resource filtering." },
  { stage: "Ideate", insight: "Brainstormed solutions included AI resource recommendation, personalized roadmap, smart study planner, progress dashboard, overload score, and quiz and self-evaluation." },
  { stage: "Solution Build", insight: "LearnWise AI was built with registration/login, dashboard, roadmap, curated resource hub, smart planner, overload score, quiz, reminders, progress analytics, and admin portal." },
  { stage: "Test", insight: "The test flow covers registering a user, selecting class and goal, following a roadmap, opening resources, attempting quiz, completing tasks, tracking progress, and reviewing overload score." },
];

export const heroMetrics = [
  { label: "Decision time", value: "-38%" },
  { label: "Resources completed", value: "+27%" },
  { label: "Overload score", value: "-22%" },
];
