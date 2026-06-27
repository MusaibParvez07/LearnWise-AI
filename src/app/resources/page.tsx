"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileQuestion,
  FileText,
  Film,
  LayoutGrid,
  Link2,
  Rocket,
  Search,
  Share2,
  Sparkles,
  Star,
  Target,
  Trophy,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { recordLearningEvent, type LearnWiseUser, useLearnWiseUser } from "@/lib/learnwise-client";

type Category = "Videos" | "Notes" | "Practice" | "Projects" | "Revision" | "Tests";
type Difficulty = "Beginner" | "Intermediate" | "Advanced";

type Platform = {
  name: string;
  url: string;
  difficulty: Difficulty;
  time: string;
  badge: string;
  type: Category;
  icon: string;
};

type SmartResource = {
  id: string;
  topic: string;
  category: Category;
  platform: string;
  name: string;
  url: string;
  difficulty: Difficulty;
  estimatedTime: string;
  qualityBadge: string;
  icon: string;
  reason: string;
};

type ResourceState = {
  bookmarked: string[];
  completed: string[];
  opened: string[];
  recent: string[];
  streak: number;
  lastCompletedDate?: string;
};

type ActivityData = {
  completedTasks?: number;
  totalTasks?: number;
  savedResources?: number;
  completedResources?: number;
  openedResources?: number;
  bookmarkedResources?: number;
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

const resourcePrefix = "learnwise_resources_";
const activityPrefix = "learnwise_activity_";
const roadmapPrefix = "learnwise_roadmap_";

const filters = ["Videos", "Notes", "Practice", "Projects", "Revision", "Bookmarked", "Completed"] as const;
const difficultyFilters = ["Beginner", "Intermediate", "Advanced"] as const;

const topicsByGoal: Record<string, string[]> = {
  Mathematics: ["Number System", "Algebra Basics", "Linear Equations", "Geometry", "Mensuration", "Data Handling", "Revision & Practice Test"],
  Science: ["Physics Basics", "Chemistry Basics", "Biology Basics", "Diagrams & Experiments", "NCERT Question Practice", "Revision Test"],
  "Exam Preparation": ["Syllabus Mapping", "Chapter Prioritization", "NCERT Reading", "Practice Questions", "Previous Year Questions", "Timed Test", "Final Revision"],
  "Foundation Learning": ["Concept Diagnosis", "NCERT Basics", "Guided Examples", "Daily Practice", "Doubt Clearing", "Weekly Revision"],
  "Improve Study Consistency": ["Study Routine Setup", "Small Daily Targets", "Distraction Control", "Practice Tracking", "Weekly Review", "Revision Habit"],
  Physics: ["Units & Measurements", "Motion", "Laws of Motion", "Work, Energy & Power", "Electricity & Magnetism", "Optics", "Numericals & PYQs"],
  Chemistry: ["Atomic Structure", "Chemical Bonding", "States of Matter", "Thermodynamics", "Organic Chemistry Basics", "Inorganic Chemistry", "PYQ Practice"],
  Biology: ["Cell Biology", "Plant Physiology", "Human Physiology", "Genetics", "Evolution", "Ecology", "Diagrams & NCERT Revision"],
  "Computer Science": ["Programming Basics", "Python / C++ Basics", "Data Types & Control Flow", "Functions", "File Handling", "SQL Basics", "Mini Project"],
  "Board Exam Preparation": ["Syllabus Blueprint", "NCERT Revision", "Chapter Notes", "Answer Writing Practice", "Sample Papers", "Previous Year Papers", "Final Revision Plan"],
  "Entrance Exam Preparation": ["Concept Revision", "Formula Sheet", "Topic-wise MCQs", "Speed Practice", "Test Analysis", "Previous Year Papers", "Final Accuracy Review"],
  "Data Structures and Algorithms": ["Arrays", "Strings", "Linked List", "Stack & Queue", "Trees", "Graphs", "Dynamic Programming", "Interview Practice"],
  "Web Development": ["HTML", "CSS", "JavaScript", "React", "Next.js", "Backend Basics", "Portfolio Project"],
  "Programming Languages": ["Programming Fundamentals", "C Programming", "C++", "Java", "Python Basics", "Problem Solving", "Mini Coding Project"],
  DBMS: ["DBMS Basics", "ER Model", "Relational Model", "SQL Basics", "Joins", "Normalization", "Transactions", "Mini Database Project"],
  "Placement Preparation": ["Aptitude", "Verbal Ability", "Reasoning", "DSA Basics", "SQL", "Resume Projects", "Practice Interviews"],
  "AI/ML Basics": ["Python Basics", "NumPy", "Pandas", "Data Visualization", "Machine Learning Basics", "Regression", "Classification", "Mini ML Project"],
  "Project Building": ["Problem Selection", "Requirement Analysis", "UI Design", "Frontend Development", "Backend Development", "Database Integration", "Deployment"],
  "Advanced DSA": ["Recursion", "Trees", "Graph Algorithms", "Dynamic Programming", "Greedy Algorithms", "System Design Basics", "Interview Problems"],
  "Full Stack Development": ["Advanced JavaScript", "React / Next.js", "Node.js", "Express.js", "Database Integration", "Authentication", "Full Stack Project Deployment"],
  "Data Science": ["Python", "NumPy & Pandas", "Data Cleaning", "Visualization", "Statistics", "Machine Learning", "Capstone Project"],
  "AI/ML": ["Python for ML", "Linear Algebra Basics", "Supervised Learning", "Unsupervised Learning", "Model Evaluation", "Deep Learning Basics", "AI Mini Project"],
  "Research / Thesis Preparation": ["Research Topic Selection", "Literature Review", "Problem Gap Identification", "Methodology", "Experiment / Survey Design", "Paper Writing", "Final Report"],
};

const platformProfiles: Record<string, Platform[]> = {
  "middle|Mathematics": [
    platform("Khan Academy Mathematics", "https://www.khanacademy.org/math", "Beginner", "18 min", "Best video", "Videos", "KA"),
    platform("NCERT Mathematics Textbook", "https://ncert.nic.in/textbook.php", "Beginner", "25 min", "Official notes", "Notes", "NC"),
    platform("Toppr Mathematics Practice", "https://www.toppr.com/guides/maths/", "Intermediate", "20 min", "Focused practice", "Practice", "TP"),
    platform("GeoGebra Activity Builder", "https://www.geogebra.org/", "Intermediate", "30 min", "Mini project", "Projects", "GG"),
    platform("NCERT Solutions", "https://www.learncbse.in/ncert-solutions-for-class-10-maths/", "Beginner", "15 min", "Revision notes", "Revision", "NS"),
    platform("Khan Academy Unit Test", "https://www.khanacademy.org/math", "Intermediate", "20 min", "Practice test", "Tests", "KT"),
  ],
  "middle|Science": [
    platform("Khan Academy Science", "https://www.khanacademy.org/science", "Beginner", "18 min", "Best video", "Videos", "KA"),
    platform("NCERT Science Textbook", "https://ncert.nic.in/textbook.php", "Beginner", "25 min", "Official notes", "Notes", "NC"),
    platform("Physics Wallah Foundation", "https://www.pw.live/school-prep", "Intermediate", "20 min", "Focused practice", "Practice", "PW"),
    platform("PhET Interactive Simulations", "https://phet.colorado.edu/", "Intermediate", "30 min", "Mini activity", "Projects", "PH"),
    platform("NCERT Science Solutions", "https://www.learncbse.in/ncert-solutions-for-class-10-science/", "Beginner", "15 min", "Revision notes", "Revision", "NS"),
    platform("Khan Academy Science Quiz", "https://www.khanacademy.org/science", "Intermediate", "20 min", "Practice test", "Tests", "KT"),
  ],
  "middle|Exam Preparation": [
    platform("Khan Academy Concept Videos", "https://www.khanacademy.org/", "Beginner", "18 min", "Best video", "Videos", "KA"),
    platform("NCERT Textbook", "https://ncert.nic.in/textbook.php", "Beginner", "25 min", "Official notes", "Notes", "NC"),
    platform("Toppr Practice Questions", "https://www.toppr.com/guides/", "Intermediate", "25 min", "Focused practice", "Practice", "TP"),
    platform("Chapter-wise Worksheet Plan", "https://www.learncbse.in/", "Beginner", "30 min", "Mini activity", "Projects", "LW"),
    platform("NCERT Solutions", "https://www.learncbse.in/ncert-solutions/", "Beginner", "15 min", "Revision notes", "Revision", "NS"),
    platform("CBSE Sample Papers", "https://cbseacademic.nic.in/SQP_CLASSXII_2025-26.html", "Advanced", "45 min", "Practice test", "Tests", "CB"),
  ],
  "senior|Physics": [
    platform("Physics Wallah Physics", "https://www.pw.live/", "Intermediate", "25 min", "Best video", "Videos", "PW"),
    platform("NCERT Physics", "https://ncert.nic.in/textbook.php", "Beginner", "30 min", "Official notes", "Notes", "NC"),
    platform("Previous Year Numericals", "https://www.selfstudys.com/books/cbse-previous-year-question-paper", "Advanced", "35 min", "PYQ practice", "Practice", "PY"),
    platform("PhET Physics Simulation", "https://phet.colorado.edu/en/simulations/filter?subjects=physics", "Intermediate", "30 min", "Mini activity", "Projects", "PH"),
    platform("Khan Academy Physics Review", "https://www.khanacademy.org/science/physics", "Intermediate", "20 min", "Revision notes", "Revision", "KA"),
    platform("Physics Wallah Test Practice", "https://www.pw.live/", "Advanced", "45 min", "Practice test", "Tests", "PW"),
  ],
  "senior|Chemistry": [
    platform("Physics Wallah Chemistry", "https://www.pw.live/", "Intermediate", "25 min", "Best video", "Videos", "PW"),
    platform("NCERT Chemistry", "https://ncert.nic.in/textbook.php", "Beginner", "30 min", "Official notes", "Notes", "NC"),
    platform("Chapter-wise Chemistry PYQs", "https://www.selfstudys.com/books/cbse-previous-year-question-paper", "Advanced", "35 min", "PYQ practice", "Practice", "PY"),
    platform("ChemCollective Virtual Lab", "http://chemcollective.org/vlabs", "Intermediate", "35 min", "Mini activity", "Projects", "CC"),
    platform("Khan Academy Chemistry Review", "https://www.khanacademy.org/science/chemistry", "Intermediate", "20 min", "Revision notes", "Revision", "KA"),
    platform("Chemistry PYQ Test", "https://www.selfstudys.com/books/cbse-previous-year-question-paper", "Advanced", "45 min", "Practice test", "Tests", "PY"),
  ],
  "senior|Biology": [
    platform("Khan Academy Biology", "https://www.khanacademy.org/science/biology", "Beginner", "22 min", "Best video", "Videos", "KA"),
    platform("NCERT Biology", "https://ncert.nic.in/textbook.php", "Beginner", "30 min", "Official notes", "Notes", "NC"),
    platform("Biology PYQ Practice", "https://www.selfstudys.com/books/cbse-previous-year-question-paper", "Advanced", "35 min", "PYQ practice", "Practice", "PY"),
    platform("Biology Diagrams Practice", "https://www.khanacademy.org/science/biology", "Intermediate", "30 min", "Diagram activity", "Projects", "BD"),
    platform("NCERT Biology Revision", "https://ncert.nic.in/textbook.php", "Beginner", "20 min", "Revision notes", "Revision", "NC"),
    platform("Khan Academy Biology Quiz", "https://www.khanacademy.org/science/biology", "Intermediate", "30 min", "Practice test", "Tests", "KT"),
  ],
  "senior|Computer Science": [
    platform("CodeWithHarry Programming", "https://www.codewithharry.com/videos/", "Beginner", "24 min", "Best video", "Videos", "CH"),
    platform("Programiz Python Notes", "https://www.programiz.com/python-programming", "Beginner", "25 min", "Best notes", "Notes", "PR"),
    platform("HackerRank Practice", "https://www.hackerrank.com/domains/python", "Intermediate", "30 min", "Practice platform", "Practice", "HR"),
    platform("Replit Mini Project", "https://replit.com/", "Intermediate", "45 min", "Mini project", "Projects", "RP"),
    platform("NCERT Computer Science", "https://ncert.nic.in/textbook.php", "Beginner", "20 min", "Revision notes", "Revision", "NC"),
    platform("HackerRank Python Quiz", "https://www.hackerrank.com/domains/python", "Intermediate", "25 min", "Practice test", "Tests", "HR"),
  ],
  "ug|Data Structures and Algorithms": [
    platform("Abdul Bari DSA Videos", "https://www.youtube.com/@abdul_bari", "Intermediate", "25 min", "Best video", "Videos", "AB"),
    platform("GeeksforGeeks DSA Notes", "https://www.geeksforgeeks.org/data-structures/", "Beginner", "20 min", "Best notes", "Notes", "GFG"),
    platform("LeetCode Practice", "https://leetcode.com/problemset/", "Intermediate", "35 min", "Practice platform", "Practice", "LC"),
    platform("GitHub DSA Tracker", "https://github.com/topics/data-structures-algorithms", "Intermediate", "45 min", "Mini project", "Projects", "GH"),
    platform("NeetCode Roadmap", "https://neetcode.io/roadmap", "Intermediate", "20 min", "Revision roadmap", "Revision", "NC"),
    platform("takeUforward Practice", "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/", "Advanced", "40 min", "Practice test", "Tests", "TUF"),
  ],
  "ug|Web Development": [
    platform("freeCodeCamp Web Development", "https://www.freecodecamp.org/learn/2022/responsive-web-design/", "Beginner", "25 min", "Best video", "Videos", "FCC"),
    platform("MDN Web Docs", "https://developer.mozilla.org/en-US/docs/Learn", "Beginner", "25 min", "Best notes", "Notes", "MDN"),
    platform("Frontend Mentor", "https://www.frontendmentor.io/challenges", "Intermediate", "40 min", "Practice platform", "Practice", "FM"),
    platform("Vercel Templates", "https://vercel.com/templates", "Intermediate", "45 min", "Mini project", "Projects", "VC"),
    platform("React Official Docs", "https://react.dev/learn", "Intermediate", "25 min", "Revision docs", "Revision", "RD"),
    platform("freeCodeCamp Web Quiz", "https://www.freecodecamp.org/learn", "Beginner", "30 min", "Practice test", "Tests", "FCC"),
  ],
  "ug|Programming Languages": [
    platform("CodeWithHarry Programming", "https://www.codewithharry.com/videos/", "Beginner", "22 min", "Best video", "Videos", "CH"),
    platform("Programiz", "https://www.programiz.com/", "Beginner", "25 min", "Best notes", "Notes", "PR"),
    platform("HackerRank Practice", "https://www.hackerrank.com/domains/tutorials/10-days-of-javascript", "Intermediate", "35 min", "Practice platform", "Practice", "HR"),
    platform("GitHub Coding Projects", "https://github.com/topics/beginner-project", "Intermediate", "45 min", "Mini project", "Projects", "GH"),
    platform("GeeksforGeeks Reference", "https://www.geeksforgeeks.org/programming-language/", "Intermediate", "20 min", "Revision notes", "Revision", "GFG"),
    platform("HackerRank Skill Test", "https://www.hackerrank.com/skills-directory", "Intermediate", "30 min", "Practice test", "Tests", "HR"),
  ],
  "ug|DBMS": [
    platform("Gate Smashers DBMS", "https://www.youtube.com/@GateSmashers", "Intermediate", "25 min", "Best video", "Videos", "GS"),
    platform("GeeksforGeeks DBMS", "https://www.geeksforgeeks.org/dbms/", "Beginner", "25 min", "Best notes", "Notes", "GFG"),
    platform("SQLBolt", "https://sqlbolt.com/", "Beginner", "30 min", "Practice platform", "Practice", "SB"),
    platform("DB Fiddle Project", "https://www.db-fiddle.com/", "Intermediate", "45 min", "Mini project", "Projects", "DB"),
    platform("W3Schools SQL", "https://www.w3schools.com/sql/", "Beginner", "20 min", "Revision notes", "Revision", "W3"),
    platform("SQLBolt Assessment", "https://sqlbolt.com/", "Intermediate", "30 min", "Practice test", "Tests", "SB"),
  ],
  "ug|Placement Preparation": [
    platform("GeeksforGeeks Placement Prep", "https://www.geeksforgeeks.org/placement-preparation/", "Intermediate", "25 min", "Best video", "Videos", "GFG"),
    platform("InterviewBit Notes", "https://www.interviewbit.com/courses/programming/", "Intermediate", "25 min", "Best notes", "Notes", "IB"),
    platform("IndiaBIX Aptitude", "https://www.indiabix.com/", "Beginner", "30 min", "Practice platform", "Practice", "IX"),
    platform("GitHub Resume Projects", "https://github.com/topics/portfolio-project", "Intermediate", "45 min", "Mini project", "Projects", "GH"),
    platform("LeetCode Easy/Medium", "https://leetcode.com/problemset/", "Intermediate", "25 min", "Revision practice", "Revision", "LC"),
    platform("Pramp Interviews", "https://www.pramp.com/", "Advanced", "45 min", "Practice test", "Tests", "PR"),
  ],
  "ug|AI/ML Basics": [
    platform("freeCodeCamp ML Videos", "https://www.freecodecamp.org/news/tag/machine-learning/", "Beginner", "25 min", "Best video", "Videos", "FCC"),
    platform("Google ML Crash Course", "https://developers.google.com/machine-learning/crash-course", "Beginner", "30 min", "Best notes", "Notes", "GML"),
    platform("Kaggle Learn", "https://www.kaggle.com/learn", "Beginner", "35 min", "Practice platform", "Practice", "KG"),
    platform("Kaggle Notebook Project", "https://www.kaggle.com/code", "Intermediate", "45 min", "Mini project", "Projects", "KG"),
    platform("Scikit-learn Tutorials", "https://scikit-learn.org/stable/tutorial/index.html", "Intermediate", "25 min", "Revision docs", "Revision", "SK"),
    platform("Google ML Exercises", "https://developers.google.com/machine-learning/crash-course", "Intermediate", "35 min", "Practice test", "Tests", "GML"),
  ],
  "ug|Project Building": [
    platform("freeCodeCamp Projects", "https://www.freecodecamp.org/learn", "Beginner", "25 min", "Best video", "Videos", "FCC"),
    platform("GitHub Projects", "https://github.com/topics/project", "Intermediate", "25 min", "Best notes", "Notes", "GH"),
    platform("Frontend Mentor", "https://www.frontendmentor.io/challenges", "Intermediate", "40 min", "Practice platform", "Practice", "FM"),
    platform("Vercel Deployment", "https://vercel.com/docs", "Intermediate", "45 min", "Mini project", "Projects", "VC"),
    platform("MongoDB Docs", "https://www.mongodb.com/docs/", "Intermediate", "25 min", "Revision docs", "Revision", "MDB"),
    platform("GitHub Issues Checklist", "https://docs.github.com/en/issues", "Intermediate", "30 min", "Practice test", "Tests", "GH"),
  ],
  "pg|Advanced DSA": [
    platform("takeUforward Advanced DSA", "https://takeuforward.org/", "Advanced", "30 min", "Best video", "Videos", "TUF"),
    platform("CP Algorithms", "https://cp-algorithms.com/", "Advanced", "30 min", "Best notes", "Notes", "CPA"),
    platform("LeetCode Advanced", "https://leetcode.com/problemset/", "Advanced", "45 min", "Practice platform", "Practice", "LC"),
    platform("GitHub Algorithm Project", "https://github.com/topics/algorithms", "Advanced", "60 min", "Mini project", "Projects", "GH"),
    platform("CP Algorithms Revision", "https://cp-algorithms.com/", "Advanced", "25 min", "Revision notes", "Revision", "CPA"),
    platform("LeetCode Contest", "https://leetcode.com/contest/", "Advanced", "45 min", "Practice test", "Tests", "LC"),
  ],
  "pg|Full Stack Development": [
    platform("CodeWithHarry Full Stack", "https://www.codewithharry.com/videos/", "Intermediate", "30 min", "Best video", "Videos", "CH"),
    platform("Next.js Docs", "https://nextjs.org/docs", "Intermediate", "30 min", "Best notes", "Notes", "NX"),
    platform("Frontend Mentor", "https://www.frontendmentor.io/challenges", "Intermediate", "45 min", "Practice platform", "Practice", "FM"),
    platform("Vercel Full Stack Templates", "https://vercel.com/templates", "Advanced", "60 min", "Mini project", "Projects", "VC"),
    platform("React Docs", "https://react.dev/learn", "Intermediate", "25 min", "Revision docs", "Revision", "RD"),
    platform("Next.js Learn Quiz", "https://nextjs.org/learn", "Intermediate", "35 min", "Practice test", "Tests", "NX"),
  ],
  "pg|Data Science": [
    platform("freeCodeCamp Data Science", "https://www.freecodecamp.org/news/tag/data-science/", "Intermediate", "30 min", "Best video", "Videos", "FCC"),
    platform("Pandas Docs", "https://pandas.pydata.org/docs/", "Intermediate", "30 min", "Best notes", "Notes", "PD"),
    platform("Kaggle Learn", "https://www.kaggle.com/learn", "Intermediate", "45 min", "Practice platform", "Practice", "KG"),
    platform("Kaggle Dataset Project", "https://www.kaggle.com/datasets", "Advanced", "60 min", "Mini project", "Projects", "KG"),
    platform("Pandas User Guide", "https://pandas.pydata.org/docs/user_guide/index.html", "Intermediate", "25 min", "Revision notes", "Revision", "PD"),
    platform("Kaggle Micro-Course Exercise", "https://www.kaggle.com/learn", "Intermediate", "35 min", "Practice test", "Tests", "KG"),
  ],
  "pg|AI/ML": [
    platform("DeepLearning.AI", "https://www.deeplearning.ai/", "Advanced", "30 min", "Best video", "Videos", "DL"),
    platform("TensorFlow Docs", "https://www.tensorflow.org/learn", "Advanced", "30 min", "Best notes", "Notes", "TF"),
    platform("Kaggle ML Practice", "https://www.kaggle.com/learn", "Intermediate", "45 min", "Practice platform", "Practice", "KG"),
    platform("Kaggle AI Notebook", "https://www.kaggle.com/code", "Advanced", "60 min", "Mini project", "Projects", "KG"),
    platform("Scikit-learn Model Selection", "https://scikit-learn.org/stable/model_selection.html", "Advanced", "25 min", "Revision notes", "Revision", "SK"),
    platform("TensorFlow Tutorials", "https://www.tensorflow.org/tutorials", "Advanced", "40 min", "Practice test", "Tests", "TF"),
  ],
  "pg|Research / Thesis Preparation": [
    platform("Semantic Scholar Topic Search", "https://www.semanticscholar.org/", "Intermediate", "25 min", "Best video", "Videos", "SS"),
    platform("Google Scholar", "https://scholar.google.com/", "Intermediate", "30 min", "Best notes", "Notes", "GS"),
    platform("Semantic Scholar Literature Review", "https://www.semanticscholar.org/", "Advanced", "45 min", "Practice platform", "Practice", "SS"),
    platform("Overleaf Thesis Template", "https://www.overleaf.com/gallery/tagged/thesis", "Intermediate", "60 min", "Mini project", "Projects", "OV"),
    platform("Purdue OWL Research Writing", "https://owl.purdue.edu/owl/research_and_citation/conducting_research/index.html", "Intermediate", "25 min", "Revision notes", "Revision", "PO"),
    platform("Google Scholar Alerts", "https://scholar.google.com/", "Intermediate", "30 min", "Practice test", "Tests", "GS"),
  ],
};

function platform(name: string, url: string, difficulty: Difficulty, time: string, badge: string, type: Category, icon: string): Platform {
  return { name, url, difficulty, time, badge, type, icon };
}

function levelKey(classLevel: string) {
  if (["Class 8", "Class 9", "Class 10"].includes(classLevel)) return "middle";
  if (["Class 11", "Class 12"].includes(classLevel)) return "senior";
  if (classLevel === "PG / Postgraduate") return "pg";
  return "ug";
}

function resourceKey(classLevel: string, goal: string) {
  const key = `${levelKey(classLevel)}|${goal}`;
  if (platformProfiles[key]) return key;
  if (levelKey(classLevel) === "middle") return goal === "Science" ? "middle|Science" : "middle|Mathematics";
  if (levelKey(classLevel) === "senior") return goal === "Computer Science" ? "senior|Computer Science" : goal === "Biology" ? "senior|Biology" : goal === "Chemistry" ? "senior|Chemistry" : "senior|Physics";
  if (levelKey(classLevel) === "pg") return "pg|Data Science";
  return "ug|Project Building";
}

function resourceId(topic: string, category: Category, platformName: string) {
  return `${topic}-${category}-${platformName}`.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
}

function buildResources(user: LearnWiseUser | null) {
  const classLevel = user?.classLevel ?? "UG / Undergraduate";
  const goal = user?.goal ?? "Data Structures and Algorithms";
  const profile = platformProfiles[resourceKey(classLevel, goal)];
  const topics = topicsByGoal[goal] ?? topicsByGoal["Data Structures and Algorithms"];

  return topics.flatMap((topic) =>
    profile.map((item) => ({
      id: resourceId(topic, item.type, item.name),
      topic,
      category: item.type,
      platform: item.name,
      name: `${topic}: ${item.name}`,
      url: item.url,
      difficulty: item.difficulty,
      estimatedTime: item.time,
      qualityBadge: item.badge,
      icon: item.icon,
      reason: `We recommend ${item.name} because it matches ${topic} in your ${goal} roadmap and keeps your next action focused.`,
    })),
  );
}

function storageSafe(value: string) {
  return value.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
}

function stateKey(user: LearnWiseUser) {
  return `${resourcePrefix}${user.email}_${storageSafe(user.classLevel)}_${storageSafe(user.goal)}`;
}

function activityKey(user: LearnWiseUser) {
  return `${activityPrefix}${user.email}`;
}

function roadmapTitle(goal: string) {
  const titles: Record<string, string> = {
    Mathematics: "Mathematics Roadmap",
    Science: "Science Roadmap",
    "Exam Preparation": "Exam Preparation Roadmap",
    "Data Structures and Algorithms": "Data Structures and Algorithms Roadmap",
    "Web Development": "Web Development Roadmap",
    "Programming Languages": "Programming Languages Roadmap",
    DBMS: "DBMS Roadmap",
    "Placement Preparation": "Placement Preparation Roadmap",
    "AI/ML Basics": "AI/ML Basics Roadmap",
    "Project Building": "Project Building Roadmap",
    "Advanced DSA": "Advanced DSA Roadmap",
    "Full Stack Development": "Full Stack Development Roadmap",
    "Data Science": "Data Science Roadmap",
    "AI/ML": "AI/ML Roadmap",
    "Research / Thesis Preparation": "Research / Thesis Preparation Roadmap",
  };

  return titles[goal] ?? `${goal} Roadmap`;
}

function roadmapKey(user: LearnWiseUser) {
  return `${roadmapPrefix}${user.email}_${storageSafe(user.classLevel)}_${storageSafe(user.goal)}_${storageSafe(roadmapTitle(user.goal))}`;
}

function readState(key: string): ResourceState {
  const raw = localStorage.getItem(key);
  if (!raw) return { bookmarked: [], completed: [], opened: [], recent: [], streak: 0 };

  try {
    const parsed = JSON.parse(raw) as Partial<ResourceState>;
    return {
      bookmarked: Array.isArray(parsed.bookmarked) ? parsed.bookmarked : [],
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      opened: Array.isArray(parsed.opened) ? parsed.opened : [],
      recent: Array.isArray(parsed.recent) ? parsed.recent : [],
      streak: Number(parsed.streak ?? 0),
      lastCompletedDate: parsed.lastCompletedDate,
    };
  } catch {
    localStorage.removeItem(key);
    return { bookmarked: [], completed: [], opened: [], recent: [], streak: 0 };
  }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function minutesFromEstimate(value: string) {
  const minutes = Number.parseInt(value, 10);
  return Number.isFinite(minutes) ? minutes : 15;
}

function updateLearningActivity(user: LearnWiseUser, resource: SmartResource, state: ResourceState, action: "open" | "complete" | "bookmark") {
  const key = activityKey(user);
  const raw = localStorage.getItem(key);
  const previous = raw ? (JSON.parse(raw) as ActivityData) : {};
  const recentActivity = previous.recentActivity ?? [];
  const completedTopics = new Set(state.completed.map((id) => id.split("-").slice(0, 2).join("-")));

  const next: ActivityData = {
    ...previous,
    savedResources: state.bookmarked.length,
    bookmarkedResources: state.bookmarked.length,
    completedResources: state.completed.length,
    openedResources: state.opened.length,
    completedTasks: Math.max(previous.completedTasks ?? 0, state.completed.length),
    totalTasks: Math.max(previous.totalTasks ?? 0, buildResources(user).length),
    completedTopics: Math.max(previous.completedTopics ?? 0, completedTopics.size),
    totalTopics: Math.max(previous.totalTopics ?? 0, topicsByGoal[user.goal]?.length ?? 1),
    resourceSwitchCount: (previous.resourceSwitchCount ?? 0) + (action === "open" ? 1 : 0),
    searchTimeMinutes: previous.searchTimeMinutes ?? 0,
    learningTimeMinutes: (previous.learningTimeMinutes ?? 0) + (action === "open" || action === "complete" ? minutesFromEstimate(resource.estimatedTime) : 0),
    recentActivity: [
      action === "complete" ? `Completed resource: ${resource.platform}` : action === "bookmark" ? `Bookmarked resource: ${resource.platform}` : `Opened resource: ${resource.platform}`,
      ...recentActivity,
    ].slice(0, 6),
  };

  localStorage.setItem(key, JSON.stringify(next));
  recordLearningEvent(user, {
    type: "resource",
    label: action === "complete" ? `Completed resource: ${resource.platform}` : action === "bookmark" ? `Bookmarked resource: ${resource.platform}` : `Opened resource: ${resource.platform}`,
    minutes: action === "open" || action === "complete" ? minutesFromEstimate(resource.estimatedTime) : 0,
  });
}

function updateRoadmapProgress(user: LearnWiseUser, resource: SmartResource) {
  const key = roadmapKey(user);
  const raw = localStorage.getItem(key);
  const topics = topicsByGoal[user.goal] ?? [];
  let completedTopics: string[] = [];

  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { completedTopics?: string[] };
      completedTopics = Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [];
    } catch {
      completedTopics = [];
    }
  }

  if (!completedTopics.includes(resource.topic)) completedTopics.push(resource.topic);

  localStorage.setItem(
    key,
    JSON.stringify({
      classLevel: user.classLevel,
      goal: user.goal,
      roadmapTitle: roadmapTitle(user.goal),
      completedTopics: completedTopics.filter((topic) => topics.includes(topic)),
      updatedAt: new Date().toISOString(),
    }),
  );
}

function categoryIcon(category: Category) {
  if (category === "Videos") return Film;
  if (category === "Notes") return FileText;
  if (category === "Practice") return LayoutGrid;
  if (category === "Projects") return Rocket;
  if (category === "Revision") return BookOpenCheck;
  return FileQuestion;
}

function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  if (category === "Videos") return <Film className={className} />;
  if (category === "Notes") return <FileText className={className} />;
  if (category === "Practice") return <LayoutGrid className={className} />;
  if (category === "Projects") return <Rocket className={className} />;
  if (category === "Revision") return <BookOpenCheck className={className} />;
  return <FileQuestion className={className} />;
}

function filterByType(resource: SmartResource, filter: string, state: ResourceState) {
  if (filter === "All") return true;
  if (filter === "Bookmarked") return state.bookmarked.includes(resource.id);
  if (filter === "Completed") return state.completed.includes(resource.id);
  return resource.category === filter;
}

function favoriteType(resources: SmartResource[], state: ResourceState) {
  const counts = state.opened.reduce<Record<string, number>>((acc, id) => {
    const category = resources.find((item) => item.id === id)?.category;
    if (category) acc[category] = (acc[category] ?? 0) + 1;
    return acc;
  }, {});
  const winner = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return winner?.[0] ?? "Not enough data";
}

function ResourceCard({
  resource,
  bookmarked,
  completed,
  onBookmark,
  onComplete,
  onOpen,
  onShare,
}: {
  resource: SmartResource;
  bookmarked: boolean;
  completed: boolean;
  onBookmark: () => void;
  onComplete: () => void;
  onOpen: () => void;
  onShare: () => void;
}) {
  return (
    <Card className="group transition hover:-translate-y-0.5 hover:shadow-md">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
              {resource.icon}
            </div>
            <div className="min-w-0">
              <CardTitle className="line-clamp-2 text-base leading-snug">{resource.name}</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">{resource.topic}</p>
            </div>
          </div>
          <Badge variant={completed ? "default" : "secondary"}>{completed ? "Completed" : resource.qualityBadge}</Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1">
            <CategoryIcon category={resource.category} className="size-3" />
            {resource.category}
          </Badge>
          <Badge variant="outline">{resource.difficulty}</Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="size-3" />
            {resource.estimatedTime}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-6 text-muted-foreground">{resource.reason}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button onClick={onOpen}>
            <ExternalLink className="size-4" />
            Open Resource
          </Button>
          <Button variant={bookmarked ? "default" : "outline"} onClick={onBookmark}>
            <BookMarked className="size-4" />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </Button>
          <Button variant={completed ? "secondary" : "outline"} onClick={onComplete} disabled={completed}>
            <CheckCircle2 className="size-4" />
            {completed ? "Completed" : "Mark Complete"}
          </Button>
          <Button variant="outline" onClick={onShare}>
            <Share2 className="size-4" />
            Share
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ResourcesPage() {
  const { user, ready } = useLearnWiseUser();
  const resources = useMemo(() => buildResources(user), [user]);
  const [state, setState] = useState<ResourceState>({ bookmarked: [], completed: [], opened: [], recent: [], streak: 0 });
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [difficulty, setDifficulty] = useState<string>("All");
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    if (!ready || !user) return;
    queueMicrotask(() => setState(readState(stateKey(user))));
  }, [ready, user]);

  function saveState(next: ResourceState) {
    if (!user) return;
    localStorage.setItem(stateKey(user), JSON.stringify(next));
    setState(next);
  }

  function updateState(resource: SmartResource, action: "open" | "complete" | "bookmark") {
    if (!user) return;

    const next: ResourceState = {
      ...state,
      opened: action === "open" ? [resource.id, ...state.opened.filter((id) => id !== resource.id)] : state.opened,
      bookmarked:
        action === "bookmark"
          ? state.bookmarked.includes(resource.id)
            ? state.bookmarked.filter((id) => id !== resource.id)
            : [resource.id, ...state.bookmarked]
          : state.bookmarked,
      completed: action === "complete" && !state.completed.includes(resource.id) ? [resource.id, ...state.completed] : state.completed,
      recent: action === "open" ? [resource.id, ...state.recent.filter((id) => id !== resource.id)].slice(0, 6) : state.recent,
    };

    if (action === "complete" && !state.completed.includes(resource.id)) {
      next.lastCompletedDate = todayKey();
      next.streak = state.lastCompletedDate === todayKey() ? Math.max(1, state.streak) : state.streak + 1;
      updateRoadmapProgress(user, resource);
    }

    saveState(next);
    updateLearningActivity(user, resource, next, action);
  }

  function openResource(resource: SmartResource) {
    updateState(resource, "open");
    window.open(resource.url, "_blank", "noopener,noreferrer");
  }

  async function shareResource(resource: SmartResource) {
    const text = `${resource.name} - ${resource.url}`;
    try {
      await navigator.clipboard.writeText(text);
      setShareMessage(`Share link copied for ${resource.platform}.`);
    } catch {
      setShareMessage(resource.url);
    }
  }

  const completedTopics = useMemo(() => new Set(state.completed.map((id) => resources.find((item) => item.id === id)?.topic).filter(Boolean)), [resources, state.completed]);
  const currentTopic = resources.find((item) => !completedTopics.has(item.topic))?.topic ?? resources[0]?.topic ?? "Current topic";
  const topicResources = resources.filter((item) => item.topic === currentTopic);
  const featured = topicResources.find((item) => item.category === "Videos") ?? resources[0];
  const practice = topicResources.find((item) => item.category === "Practice") ?? resources.find((item) => item.category === "Practice");
  const revision = topicResources.find((item) => item.category === "Revision") ?? resources.find((item) => item.category === "Revision");
  const quiz = topicResources.find((item) => item.category === "Tests") ?? resources.find((item) => item.category === "Tests");
  const completedForTopic = topicResources.filter((item) => state.completed.includes(item.id)).length;
  const currentProgress = Math.round((completedForTopic / Math.max(topicResources.length, 1)) * 100);
  const favoriteResources = resources.filter((item) => state.bookmarked.includes(item.id));
  const recentlyViewed = state.recent.map((id) => resources.find((item) => item.id === id)).filter((item): item is SmartResource => Boolean(item));
  const filteredResources = resources.filter((resource) => {
    const searchMatch = `${resource.name} ${resource.topic} ${resource.platform}`.toLowerCase().includes(searchTerm.toLowerCase());
    const typeMatch = filterByType(resource, activeFilter, state);
    const difficultyMatch = difficulty === "All" || resource.difficulty === difficulty;
    return searchMatch && typeMatch && difficultyMatch;
  });
  const allComplete = resources.length > 0 && state.completed.length >= resources.length;

  return (
    <AppShell>
      <PageHeader
        eyebrow="Smart Resource Center"
        title={`${user?.goal ?? "Personalized"} learning resources`}
        description={`${user?.classLevel ?? "Your academic level"} resources selected to reduce decision fatigue and keep your learning path focused.`}
      />

      <Card className="mb-6 border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="size-5" />
            </div>
            <div>
              <h2 className="font-semibold">LearnWise AI carefully selects only the highest quality learning resources.</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Instead of showing hundreds of resources, we recommend only the most trusted ones to help you stay focused and avoid information overload.
              </p>
            </div>
          </div>
          <Badge variant="secondary" className="w-fit">Curated, not crowded</Badge>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        {featured && (
          <Card className="animate-rise">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle>Today&apos;s AI Recommendation</CardTitle>
                <Badge className="gap-1">
                  <Star className="size-3" />
                  Today&apos;s Best Resource
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-2xl font-semibold">{featured.topic}</p>
                  <p className="mt-1 text-muted-foreground">{featured.platform}</p>
                </div>
                <Button onClick={() => openResource(featured)}>
                  <ExternalLink className="size-4" />
                  Start Learning
                </Button>
              </div>
              <div className="rounded-md border bg-muted/35 p-4">
                <p className="font-medium">Recommended because:</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">Based on your roadmap progress and current learning stage. {featured.reason}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="animate-rise">
          <CardHeader>
            <CardTitle>Continue Learning</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Current Topic</p>
              <p className="text-2xl font-semibold">{currentTopic}</p>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Progress</span>
                <span>{currentProgress}%</span>
              </div>
              <Progress value={currentProgress} />
            </div>
            <Button className="w-full" onClick={() => featured && openResource(featured)}>
              <Target className="size-4" />
              Continue
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card><CardContent className="py-4"><p className="text-sm text-muted-foreground">Resources Opened</p><p className="mt-1 text-2xl font-semibold">{state.opened.length}</p></CardContent></Card>
        <Card><CardContent className="py-4"><p className="text-sm text-muted-foreground">Resources Completed</p><p className="mt-1 text-2xl font-semibold">{state.completed.length}</p></CardContent></Card>
        <Card><CardContent className="py-4"><p className="text-sm text-muted-foreground">Bookmarks</p><p className="mt-1 text-2xl font-semibold">{state.bookmarked.length}</p></CardContent></Card>
        <Card><CardContent className="py-4"><p className="text-sm text-muted-foreground">Favorite Type</p><p className="mt-1 text-lg font-semibold">{favoriteType(resources, state)}</p></CardContent></Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Learn in 30 Minutes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-4">
          {[featured, practice, revision, quiz].filter((item): item is SmartResource => Boolean(item)).map((item) => {
            const Icon = categoryIcon(item.category);
            return (
              <button key={item.id} onClick={() => openResource(item)} className="rounded-md border p-3 text-left transition hover:bg-muted/45">
                <Icon className="mb-2 size-4 text-primary" />
                <p className="font-medium">{item.category}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.platform}</p>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <CardTitle>Recommended Resources</CardTitle>
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-muted-foreground" />
              <Input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search topic or platform" className="pl-8" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={activeFilter === "All" ? "default" : "outline"} onClick={() => setActiveFilter("All")}>All</Button>
            {filters.map((filter) => (
              <Button key={filter} size="sm" variant={activeFilter === filter ? "default" : "outline"} onClick={() => setActiveFilter(filter)}>
                {filter}
              </Button>
            ))}
            <span className="mx-1 hidden h-7 w-px bg-border sm:block" />
            <Button size="sm" variant={difficulty === "All" ? "default" : "outline"} onClick={() => setDifficulty("All")}>All Levels</Button>
            {difficultyFilters.map((level) => (
              <Button key={level} size="sm" variant={difficulty === level ? "default" : "outline"} onClick={() => setDifficulty(level)}>
                {level}
              </Button>
            ))}
          </div>

          {allComplete && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
              <div className="flex items-center gap-2 font-semibold">
                <Trophy className="size-4" />
                Excellent work. You completed every curated resource in this center.
              </div>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                bookmarked={state.bookmarked.includes(resource.id)}
                completed={state.completed.includes(resource.id)}
                onBookmark={() => updateState(resource, "bookmark")}
                onComplete={() => updateState(resource, "complete")}
                onOpen={() => openResource(resource)}
                onShare={() => shareResource(resource)}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recently Viewed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentlyViewed.length ? (
              recentlyViewed.map((item) => (
                <button key={item.id} onClick={() => openResource(item)} className="flex w-full items-center justify-between gap-3 rounded-md border p-3 text-left transition hover:bg-muted/45">
                  <span><span className="font-medium">{item.platform}</span><span className="block text-sm text-muted-foreground">{item.topic}</span></span>
                  <ExternalLink className="size-4 text-muted-foreground" />
                </button>
              ))
            ) : (
              <p className="rounded-md border p-4 text-sm text-muted-foreground">No recently viewed resources yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Favorite Resources</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {favoriteResources.length ? (
              favoriteResources.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                  <span><span className="font-medium">{item.platform}</span><span className="block text-sm text-muted-foreground">{item.topic}</span></span>
                  <Button size="sm" variant="outline" onClick={() => openResource(item)}>
                    <ExternalLink className="size-4" />
                    Continue
                  </Button>
                </div>
              ))
            ) : (
              <p className="rounded-md border p-4 text-sm text-muted-foreground">No saved resources yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {shareMessage && (
        <div className="mt-4 flex items-center gap-2 rounded-md border bg-muted/35 p-3 text-sm text-muted-foreground">
          <Link2 className="size-4" />
          {shareMessage}
        </div>
      )}
    </AppShell>
  );
}
