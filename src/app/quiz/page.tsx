"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, CheckCircle2, History, RotateCcw, Sparkles, Target, XCircle } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  activityKey,
  analyticsKey,
  normalizeActivity,
  plannerKey,
  quizKey,
  useLearnWiseUser,
  type LearnWiseActivityEvent,
} from "@/lib/learnwise-client";
import { safeGet, safeSet } from "@/lib/storage";

type ClassGroup = "Class 8-10" | "Class 11-12" | "UG" | "PG";
type Difficulty = "Easy" | "Medium" | "Hard";
type DifficultyFilter = Difficulty | "Mixed";
type QuestionType = "MCQ" | "True / False" | "Fill in the Blank";
type TypeFilter = QuestionType | "All";

type QuizQuestion = {
  id: string;
  classGroup: ClassGroup;
  goal: string;
  topic: string;
  type: QuestionType;
  difficulty: Difficulty;
  question: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers: string[];
  explanation: string;
};

type QuizAnswer = {
  question: QuizQuestion;
  selectedAnswer: string;
  correct: boolean;
};

type QuizHistoryItem = {
  id: string;
  date: string;
  topic: string;
  difficulty: DifficultyFilter;
  score: number;
  timeTaken: number;
  label: string;
  answers: QuizAnswer[];
};

type QuizState = {
  quizzesAttempted: number;
  totalQuestionsAttempted: number;
  totalCorrectAnswers: number;
  averageQuizScore: number;
  lastQuizScore: number;
  topicScores: Record<string, number[]>;
  weakTopics: Record<string, number>;
  strongTopics: Record<string, number>;
  quizHistory: QuizHistoryItem[];
};

const emptyQuizState: QuizState = {
  quizzesAttempted: 0,
  totalQuestionsAttempted: 0,
  totalCorrectAnswers: 0,
  averageQuizScore: 0,
  lastQuizScore: 0,
  topicScores: {},
  weakTopics: {},
  strongTopics: {},
  quizHistory: [],
};

const profiles = [
  { group: "Class 8-10", goal: "Mathematics", topics: ["Number System", "Algebra Basics", "Geometry", "Mensuration", "Data Handling"], focus: ["formula", "equation", "area", "graph"] },
  { group: "Class 8-10", goal: "Science", topics: ["Physics Basics", "Chemistry Basics", "Biology Basics", "Experiments", "Revision"], focus: ["force", "atom", "cell", "observation"] },
  { group: "Class 8-10", goal: "Exam Preparation", topics: ["Syllabus Mapping", "Chapter Prioritization", "NCERT Reading", "Practice Questions", "Final Revision"], focus: ["syllabus", "revision", "accuracy", "time"] },
  { group: "Class 8-10", goal: "Foundation Learning", topics: ["Concept Basics", "Reading Skills", "Practice Routine", "Revision", "Self Check"], focus: ["concept", "habit", "example", "recall"] },
  { group: "Class 8-10", goal: "Improve Study Consistency", topics: ["Daily Routine", "Small Goals", "Focused Practice", "Revision", "Reflection"], focus: ["routine", "focus", "tracking", "revision"] },
  { group: "Class 11-12", goal: "Mathematics", topics: ["Sets & Functions", "Algebra", "Trigonometry", "Calculus", "Probability"], focus: ["function", "identity", "derivative", "probability"] },
  { group: "Class 11-12", goal: "Physics", topics: ["Motion", "Laws of Motion", "Work & Energy", "Electricity", "Optics"], focus: ["velocity", "force", "energy", "current"] },
  { group: "Class 11-12", goal: "Chemistry", topics: ["Atomic Structure", "Chemical Bonding", "Thermodynamics", "Organic Basics", "Inorganic Chemistry"], focus: ["electron", "bond", "enthalpy", "functional group"] },
  { group: "Class 11-12", goal: "Biology", topics: ["Cell Biology", "Genetics", "Human Physiology", "Evolution", "Ecology"], focus: ["cell", "gene", "organ system", "ecosystem"] },
  { group: "Class 11-12", goal: "Board Exam Preparation", topics: ["Syllabus Mapping", "NCERT Revision", "Practice Papers", "PYQs", "Final Revision"], focus: ["presentation", "marks", "revision", "accuracy"] },
  { group: "Class 11-12", goal: "Entrance Exam Preparation", topics: ["Concept Revision", "Numericals", "Timed Practice", "PYQs", "Mistake Review"], focus: ["speed", "accuracy", "concept", "analysis"] },
  { group: "Class 11-12", goal: "Computer Science", topics: ["Programming Basics", "Python / C++ Basics", "Control Flow", "Functions", "SQL Basics"], focus: ["variable", "loop", "function", "query"] },
  { group: "UG", goal: "Data Structures and Algorithms", topics: ["Arrays", "Strings", "Linked List", "Stack & Queue", "Trees", "Graphs", "Dynamic Programming"], focus: ["index", "time complexity", "pointer", "recursion"] },
  { group: "UG", goal: "Web Development", topics: ["HTML", "CSS", "JavaScript", "React", "Next.js", "APIs"], focus: ["semantic", "layout", "state", "component"] },
  { group: "UG", goal: "Programming Languages", topics: ["Programming Fundamentals", "C Programming", "C++", "Java", "Python Basics", "Problem Solving"], focus: ["syntax", "loop", "OOP", "debugging"] },
  { group: "UG", goal: "DBMS", topics: ["ER Model", "SQL Basics", "Joins", "Normalization", "Transactions", "Indexing"], focus: ["entity", "query", "normal form", "ACID"] },
  { group: "UG", goal: "Placement Preparation", topics: ["Aptitude", "Reasoning", "DSA Basics", "SQL", "Mock Interviews", "Resume"], focus: ["speed", "logic", "communication", "accuracy"] },
  { group: "UG", goal: "AI/ML Basics", topics: ["Python Basics", "NumPy", "Pandas", "Regression", "Classification", "Model Evaluation"], focus: ["dataset", "feature", "model", "metric"] },
  { group: "UG", goal: "Project Building", topics: ["Problem Selection", "Requirement Analysis", "UI Design", "Development", "Deployment"], focus: ["scope", "feature", "testing", "deployment"] },
  { group: "PG", goal: "Advanced DSA", topics: ["Recursion", "Graph Algorithms", "Dynamic Programming", "Greedy Algorithms", "System Design Basics"], focus: ["state", "optimization", "complexity", "tradeoff"] },
  { group: "PG", goal: "Full Stack Development", topics: ["Advanced JavaScript", "React / Next.js", "Node.js", "Database Integration", "Authentication"], focus: ["API", "state", "server", "security"] },
  { group: "PG", goal: "Data Science", topics: ["Python", "NumPy & Pandas", "Data Cleaning", "Visualization", "Statistics", "Machine Learning"], focus: ["dataframe", "missing value", "distribution", "model"] },
  { group: "PG", goal: "AI/ML", topics: ["Python for ML", "Supervised Learning", "Unsupervised Learning", "Model Evaluation", "Deep Learning Basics"], focus: ["label", "loss", "cluster", "accuracy"] },
  { group: "PG", goal: "Research / Thesis Preparation", topics: ["Research Topic Selection", "Literature Review", "Research Gap", "Methodology", "Paper Writing"], focus: ["gap", "citation", "method", "evidence"] },
  { group: "PG", goal: "Placement Preparation", topics: ["Core CS Concepts", "DSA", "Aptitude", "System Design Basics", "Mock Interviews"], focus: ["fundamentals", "design", "interview", "clarity"] },
] as const;

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function makeQuestionBank(): QuizQuestion[] {
  const output: QuizQuestion[] = [];
  profiles.forEach((profile) => {
    profile.topics.slice(0, 6).forEach((topic, index) => {
      const focus = profile.focus[index % profile.focus.length];
      const nextFocus = profile.focus[(index + 1) % profile.focus.length];
      const base = `${slug(profile.group)}-${slug(profile.goal)}-${slug(topic)}-${index}`;
      output.push(
        {
          id: `${base}-mcq-easy`,
          classGroup: profile.group,
          goal: profile.goal,
          topic,
          type: "MCQ",
          difficulty: "Easy",
          question: `Which action is the best first step when learning ${topic}?`,
          options: [`Understand the core ${focus}`, "Open many unrelated resources", "Skip practice", "Memorize without examples"],
          correctAnswer: `Understand the core ${focus}`,
          acceptedAnswers: [`Understand the core ${focus}`],
          explanation: `Starting with the core ${focus} builds a clear base before practice or advanced resources.`,
        },
        {
          id: `${base}-tf-medium`,
          classGroup: profile.group,
          goal: profile.goal,
          topic,
          type: "True / False",
          difficulty: "Medium",
          question: `True or False: Practicing ${topic} with feedback is better than only reading notes.`,
          options: ["True", "False"],
          correctAnswer: "True",
          acceptedAnswers: ["true", "yes"],
          explanation: "Feedback reveals mistakes and makes learning measurable.",
        },
        {
          id: `${base}-fill-medium`,
          classGroup: profile.group,
          goal: profile.goal,
          topic,
          type: "Fill in the Blank",
          difficulty: "Medium",
          question: `Fill in the blank: Focused learning improves when you finish one ______ before switching resources.`,
          correctAnswer: "task",
          acceptedAnswers: ["task", "activity", "topic"],
          explanation: "Completing one task at a time reduces switching and improves retention.",
        },
        {
          id: `${base}-mcq-hard`,
          classGroup: profile.group,
          goal: profile.goal,
          topic,
          type: "MCQ",
          difficulty: "Hard",
          question: `A learner understands ${focus} in ${topic} but struggles with ${nextFocus}. What should they do next?`,
          options: ["Review mistakes and solve targeted practice", "Start a different course immediately", "Bookmark more videos", "Ignore the weak point"],
          correctAnswer: "Review mistakes and solve targeted practice",
          acceptedAnswers: ["Review mistakes and solve targeted practice"],
          explanation: "Targeted practice closes concept gaps better than collecting more material.",
        },
      );
    });
  });
  return output;
}

const QUESTION_BANK = makeQuestionBank();

function classGroupFor(classLevel = ""): ClassGroup {
  if (["Class 8", "Class 9", "Class 10"].includes(classLevel)) return "Class 8-10";
  if (["Class 11", "Class 12"].includes(classLevel)) return "Class 11-12";
  if (classLevel.includes("PG")) return "PG";
  return "UG";
}

function readQuizState(raw: unknown): QuizState {
  if (!raw || typeof raw !== "object") return emptyQuizState;
  const parsed = raw as Partial<QuizState> & { attempts?: number; averageScore?: number };
  return {
    ...emptyQuizState,
    ...parsed,
    quizzesAttempted: Math.max(0, Number(parsed.quizzesAttempted ?? parsed.attempts ?? 0)),
    totalQuestionsAttempted: Math.max(0, Number(parsed.totalQuestionsAttempted ?? 0)),
    totalCorrectAnswers: Math.max(0, Number(parsed.totalCorrectAnswers ?? 0)),
    averageQuizScore: Math.max(0, Math.min(100, Number(parsed.averageQuizScore ?? parsed.averageScore ?? 0))),
    lastQuizScore: Math.max(0, Math.min(100, Number(parsed.lastQuizScore ?? 0))),
    topicScores: parsed.topicScores && typeof parsed.topicScores === "object" ? parsed.topicScores : {},
    weakTopics: parsed.weakTopics && typeof parsed.weakTopics === "object" ? parsed.weakTopics : {},
    strongTopics: parsed.strongTopics && typeof parsed.strongTopics === "object" ? parsed.strongTopics : {},
    quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
  };
}

function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function isAnswerCorrect(question: QuizQuestion, answer: string) {
  const accepted = [question.correctAnswer, ...question.acceptedAnswers].map(normalizeAnswer);
  return accepted.includes(normalizeAnswer(answer));
}

function performanceLabel(score: number) {
  if (score <= 40) return "Needs Improvement";
  if (score <= 60) return "Basic Understanding";
  if (score <= 80) return "Good Progress";
  return "Excellent";
}

function improvementSuggestion(score: number, goal: string) {
  let base = "Excellent. You can move to the next roadmap topic.";
  if (score <= 40) base = "Revise the basics before moving ahead.";
  else if (score <= 60) base = "Practice more questions and revisit the recommended notes.";
  else if (score <= 80) base = "You are progressing well. Strengthen this topic with practice.";

  if (goal.includes("Data Structures") || goal.includes("DSA")) return `${base} Practice more problems on the same concept.`;
  if (goal.includes("Mathematics")) return `${base} Revise formulas and solve chapter questions.`;
  if (goal.includes("Web") || goal.includes("Full Stack")) return `${base} Build a small component to apply the concept.`;
  if (goal.includes("DBMS")) return `${base} Practice SQL queries and draw schema relationships.`;
  if (goal.includes("AI") || goal.includes("Data Science")) return `${base} Try a small dataset-based experiment.`;
  if (goal.includes("Placement")) return `${base} Attempt timed practice and review mistakes.`;
  if (goal.includes("Research")) return `${base} Improve literature review clarity with better evidence mapping.`;
  return base;
}

function average(values: number[]) {
  return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
}

export default function QuizPage() {
  const router = useRouter();
  const { user, content, ready } = useLearnWiseUser();
  const [loaded, setLoaded] = useState(false);
  const [quizState, setQuizState] = useState<QuizState>(emptyQuizState);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("Mixed");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [result, setResult] = useState<QuizHistoryItem | null>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [historyTopicFilter, setHistoryTopicFilter] = useState("All");

  const classGroup = useMemo(() => classGroupFor(user?.classLevel), [user?.classLevel]);
  const goal = user?.goal ?? "Mathematics";

  const availableQuestions = useMemo(
    () => QUESTION_BANK.filter((question) => question.classGroup === classGroup && question.goal === goal),
    [classGroup, goal],
  );

  const topics = useMemo(() => {
    const bankTopics = [...new Set(availableQuestions.map((question) => question.topic))];
    return bankTopics.length ? bankTopics : content.roadmap.map((item) => item.title);
  }, [availableQuestions, content.roadmap]);

  useEffect(() => {
    if (!ready || !user) return;
    const nextQuizState = readQuizState(safeGet(quizKey(user), emptyQuizState));
    const activity = normalizeActivity(JSON.stringify(safeGet(activityKey(user), null)), content.planner.length, content.roadmap.length);
    const weakTopic = Object.entries(nextQuizState.weakTopics).sort((a, b) => a[1] - b[1])[0]?.[0];
    const currentRoadmapTopic = content.roadmap[activity.completedTopics]?.title;
    const initialTopic = [weakTopic, currentRoadmapTopic, topics[0], goal].find((topic) => topic && topics.includes(topic)) ?? topics[0] ?? goal;
    queueMicrotask(() => {
      setQuizState(nextQuizState);
      setSelectedTopic(initialTopic);
      setLoaded(true);
    });
  }, [content.planner.length, content.roadmap, goal, ready, topics, user]);

  const filteredQuestions = useMemo(() => {
    const selected = availableQuestions.filter((question) => {
      const topicMatch = question.topic === selectedTopic;
      const difficultyMatch = difficulty === "Mixed" || question.difficulty === difficulty;
      const typeMatch = typeFilter === "All" || question.type === typeFilter;
      return topicMatch && difficultyMatch && typeMatch;
    });
    const topicFallback = availableQuestions.filter((question) => question.topic === selectedTopic);
    const base = selected.length >= 5 ? selected : topicFallback.length >= 5 ? topicFallback : availableQuestions;
    return base.slice(0, Math.min(10, Math.max(5, base.length)));
  }, [availableQuestions, difficulty, selectedTopic, typeFilter]);

  const currentQuestion = activeQuestions[currentIndex];
  const currentAnswer = answers.find((answer) => answer.question.id === currentQuestion?.id);

  const filteredHistory = useMemo(() => {
    return quizState.quizHistory.filter((item) => historyTopicFilter === "All" || item.topic === historyTopicFilter).slice(0, 8);
  }, [historyTopicFilter, quizState.quizHistory]);

  function startQuiz(topic = selectedTopic) {
    const nextQuestions = filteredQuestions.filter((question) => question.topic === topic);
    const chosen = (nextQuestions.length >= 5 ? nextQuestions : filteredQuestions).slice(0, Math.min(10, filteredQuestions.length));
    setActiveQuestions(chosen);
    setCurrentIndex(0);
    setSelectedAnswer("");
    setSubmitted(false);
    setAnswers([]);
    setResult(null);
    setStartTime(Date.now());
  }

  function submitAnswer() {
    if (!currentQuestion || !selectedAnswer.trim()) return;
    const correct = isAnswerCorrect(currentQuestion, selectedAnswer);
    const nextAnswer = { question: currentQuestion, selectedAnswer, correct };
    setAnswers((current) => [...current.filter((item) => item.question.id !== currentQuestion.id), nextAnswer]);
    setSubmitted(true);
  }

  function finishQuiz(finalAnswers: QuizAnswer[]) {
    if (!user || !startTime || !activeQuestions.length) return;
    const completedAnswers = activeQuestions.map(
      (question) => finalAnswers.find((answer) => answer.question.id === question.id) ?? { question, selectedAnswer: "", correct: false },
    );
    const correctCount = completedAnswers.filter((answer) => answer.correct).length;
    const score = Math.round((correctCount / completedAnswers.length) * 100);
    const timeTaken = Math.max(1, Math.round((Date.now() - startTime) / 60000));
    const label = performanceLabel(score);
    const historyItem: QuizHistoryItem = {
      id: `${Date.now()}-${slug(selectedTopic)}`,
      date: new Date().toISOString(),
      topic: selectedTopic,
      difficulty,
      score,
      timeTaken,
      label,
      answers: completedAnswers,
    };

    const topicScores = { ...quizState.topicScores };
    topicScores[selectedTopic] = [...(topicScores[selectedTopic] ?? []), score].slice(-10);
    const topicAverages = Object.entries(topicScores).map(([topic, scores]) => [topic, average(scores)] as const);
    const weakTopics = Object.fromEntries(topicAverages.filter(([, avg]) => avg < 60));
    const strongTopics = Object.fromEntries(topicAverages.filter(([, avg]) => avg >= 80));
    const totalCorrectAnswers = quizState.totalCorrectAnswers + correctCount;
    const totalQuestionsAttempted = quizState.totalQuestionsAttempted + completedAnswers.length;
    const nextQuizState: QuizState = {
      quizzesAttempted: quizState.quizzesAttempted + 1,
      totalQuestionsAttempted,
      totalCorrectAnswers,
      averageQuizScore: Math.round((totalCorrectAnswers / totalQuestionsAttempted) * 100),
      lastQuizScore: score,
      topicScores,
      weakTopics,
      strongTopics,
      quizHistory: [historyItem, ...quizState.quizHistory].slice(0, 50),
    };

    const activity = normalizeActivity(JSON.stringify(safeGet(activityKey(user), null)), content.planner.length, content.roadmap.length);
    const event: LearnWiseActivityEvent = {
      id: historyItem.id,
      type: "quiz",
      label: `Attempted quiz on ${selectedTopic} and scored ${score}%`,
      timestamp: historyItem.date,
      minutes: timeTaken,
      score,
      topic: selectedTopic,
      date: historyItem.date,
      timeSpent: timeTaken,
    };
    const recentLabel = `Attempted quiz on ${selectedTopic} and scored ${score}%`;
    const nextActivity = {
      ...activity,
      quizzesAttempted: nextQuizState.quizzesAttempted,
      averageQuizScore: nextQuizState.averageQuizScore,
      lastQuizScore: score,
      weakArea: Object.keys(weakTopics)[0] ?? "",
      learningTimeMinutes: activity.learningTimeMinutes + timeTaken,
      recentActivity: [recentLabel, ...activity.recentActivity.filter((item) => item !== recentLabel)].slice(0, 8),
      activityHistory: [event, ...activity.activityHistory].slice(0, 120),
    };

    const planner = safeGet<{ completedTasks: string[]; revisionTasks?: string[] }>(plannerKey(user), { completedTasks: [], revisionTasks: [] });
    if (score < 60) {
      const revisionTask = `Revise ${selectedTopic} and retry self evaluation`;
      planner.revisionTasks = [revisionTask, ...(planner.revisionTasks ?? []).filter((item) => item !== revisionTask)].slice(0, 4);
      safeSet(plannerKey(user), planner);
    } else if (score >= 80) {
      safeSet(`learnwise_roadmap_suggestion_${user.email}`, { topic: selectedTopic, message: "Ready to continue to the next roadmap topic." });
    }

    setQuizState(nextQuizState);
    setResult(historyItem);
    safeSet(quizKey(user), nextQuizState);
    safeSet(activityKey(user), nextActivity);
    safeSet(analyticsKey(user), nextActivity.activityHistory);
    window.dispatchEvent(new Event("learnwise-activity-change"));
  }

  function nextQuestion() {
    const mergedAnswers = currentAnswer ? answers : [...answers];
    if (currentQuestion && submitted && !mergedAnswers.some((answer) => answer.question.id === currentQuestion.id)) {
      mergedAnswers.push({ question: currentQuestion, selectedAnswer, correct: isAnswerCorrect(currentQuestion, selectedAnswer) });
    }
    if (currentIndex >= activeQuestions.length - 1) {
      finishQuiz(mergedAnswers);
      return;
    }
    setAnswers(mergedAnswers);
    setCurrentIndex((index) => index + 1);
    setSelectedAnswer("");
    setSubmitted(false);
  }

  function practiceAgain(topic: string) {
    setSelectedTopic(topic);
    setDifficulty("Mixed");
    setTypeFilter("All");
    setActiveQuestions([]);
    setResult(null);
  }

  if (!ready || !loaded) {
    return (
      <AppShell>
        <Card>
          <CardContent className="py-10 text-sm text-muted-foreground">Loading quiz workspace...</CardContent>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow="Quiz & Self Evaluation"
        title={`Evaluate ${user?.name ?? "your"} understanding`}
        description="Questions adapt to your class level, learning goal, current topic, and previous weak areas."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Class Level</p><p className="mt-1 font-semibold">{user?.classLevel}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Goal</p><p className="mt-1 font-semibold">{goal}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Selected Topic</p><p className="mt-1 font-semibold">{selectedTopic}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Previous Average</p><p className="mt-1 font-semibold">{quizState.quizzesAttempted ? `${quizState.averageQuizScore}%` : "Not attempted yet"}</p></CardContent></Card>
      </div>

      {!quizState.quizzesAttempted && !activeQuestions.length && !result && (
        <Card className="mt-5">
          <CardContent className="flex flex-col gap-3 py-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
            <span>Start your first quiz to evaluate your understanding.</span>
            <Badge variant="secondary">Quiz status: Ready</Badge>
          </CardContent>
        </Card>
      )}

      <Card className="mt-5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base"><Target className="size-4 text-primary" /> Quiz Setup</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <div className="space-y-2">
            <Label>Topic</Label>
            <Select value={selectedTopic} onValueChange={(value) => value && setSelectedTopic(value)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{topics.map((topic) => <SelectItem key={topic} value={topic}>{topic}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Difficulty</Label>
            <Select value={difficulty} onValueChange={(value) => value && setDifficulty(value as DifficultyFilter)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["Mixed", "Easy", "Medium", "Hard"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Question Type</Label>
            <Select value={typeFilter} onValueChange={(value) => value && setTypeFilter(value as TypeFilter)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["All", "MCQ", "True / False", "Fill in the Blank"].map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <Button className="w-full" onClick={() => startQuiz()} disabled={!filteredQuestions.length}>
              <Sparkles className="size-4" />
              Start Quiz
            </Button>
          </div>
        </CardContent>
      </Card>

      {currentQuestion && !result && (
        <Card className="mt-5 animate-rise">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>Question {currentIndex + 1} of {activeQuestions.length}</CardTitle>
              <div className="flex flex-wrap gap-2">
                <Badge>{currentQuestion.topic}</Badge>
                <Badge variant="secondary">{currentQuestion.difficulty}</Badge>
                <Badge variant="outline">{currentQuestion.type}</Badge>
              </div>
            </div>
            <Progress value={((currentIndex + 1) / activeQuestions.length) * 100} />
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-lg font-medium leading-7">{currentQuestion.question}</p>
            {currentQuestion.type === "Fill in the Blank" ? (
              <Input value={selectedAnswer} onChange={(event) => setSelectedAnswer(event.target.value)} disabled={submitted} placeholder="Type your answer" />
            ) : (
              <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer} disabled={submitted}>
                {currentQuestion.options?.map((option) => {
                  const isCorrectOption = submitted && option === currentQuestion.correctAnswer;
                  const isWrongSelected = submitted && option === selectedAnswer && option !== currentQuestion.correctAnswer;
                  return (
                    <Label key={option} className={`flex cursor-pointer items-center gap-3 rounded-md border p-3 ${isCorrectOption ? "border-emerald-500 bg-emerald-50 text-emerald-900" : ""} ${isWrongSelected ? "border-red-400 bg-red-50 text-red-900" : ""}`}>
                      <RadioGroupItem value={option} />
                      {option}
                    </Label>
                  );
                })}
              </RadioGroup>
            )}

            {submitted && (
              <div className={`rounded-md border p-4 ${currentAnswer?.correct ? "border-emerald-500 bg-emerald-50" : "border-red-400 bg-red-50"}`}>
                <p className="flex items-center gap-2 font-semibold">
                  {currentAnswer?.correct ? <CheckCircle2 className="size-4 text-emerald-700" /> : <XCircle className="size-4 text-red-700" />}
                  {currentAnswer?.correct ? "Correct" : "Incorrect"}
                </p>
                <p className="mt-2 text-sm">Correct answer: {currentQuestion.correctAnswer}</p>
                <p className="mt-1 text-sm text-muted-foreground">{currentQuestion.explanation}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Button onClick={submitAnswer} disabled={submitted || !selectedAnswer.trim()}>Submit Answer</Button>
              <Button variant="outline" onClick={nextQuestion} disabled={!submitted}>
                {currentIndex >= activeQuestions.length - 1 ? "Finish Quiz" : "Next Question"}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {result && (
        <div className="mt-5 space-y-5">
          <Card className="animate-rise">
            <CardHeader><CardTitle>Result Summary</CardTitle></CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
              <div><p className="text-sm text-muted-foreground">Score</p><p className="text-3xl font-semibold">{result.score}%</p></div>
              <div><p className="text-sm text-muted-foreground">Correct</p><p className="text-3xl font-semibold">{result.answers.filter((item) => item.correct).length}</p></div>
              <div><p className="text-sm text-muted-foreground">Incorrect</p><p className="text-3xl font-semibold">{result.answers.filter((item) => !item.correct).length}</p></div>
              <div><p className="text-sm text-muted-foreground">Time Taken</p><p className="text-3xl font-semibold">{result.timeTaken}m</p></div>
              <div><p className="text-sm text-muted-foreground">Accuracy</p><p className="text-3xl font-semibold">{result.score}%</p></div>
              <div><p className="text-sm text-muted-foreground">Performance</p><Badge className="mt-2">{result.label}</Badge></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Improvement Suggestion</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
              <p>{improvementSuggestion(result.score, goal)}</p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => startQuiz()}><RotateCcw className="size-4" /> Restart Quiz</Button>
                <Button variant="outline" onClick={() => router.push("/roadmap")}>Continue Roadmap</Button>
                <Button variant="outline" onClick={() => router.push("/resources")}>Open Curated Resources</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Review Answers</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {result.answers.map((answer, index) => (
                <div key={answer.question.id} className="rounded-md border p-4">
                  <div className="mb-2 flex flex-wrap gap-2">
                    <Badge variant={answer.correct ? "default" : "destructive"}>{answer.correct ? "Correct" : "Incorrect"}</Badge>
                    <Badge variant="secondary">{answer.question.topic}</Badge>
                    <Badge variant="outline">{answer.question.difficulty}</Badge>
                  </div>
                  <p className="font-medium">{index + 1}. {answer.question.question}</p>
                  <p className="mt-2 text-sm text-muted-foreground">Your answer: {answer.selectedAnswer || "No answer"}</p>
                  <p className="text-sm text-muted-foreground">Correct answer: {answer.question.correctAnswer}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{answer.question.explanation}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="size-4 text-primary" /> Weak Areas to Improve</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {Object.keys(quizState.weakTopics).length ? Object.entries(quizState.weakTopics).map(([topic, score]) => (
              <div key={topic} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><p className="font-medium">{topic}</p><p className="text-sm text-muted-foreground">Average score: {score}%</p></div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => practiceAgain(topic)}>Practice Again</Button>
                    <Button size="sm" variant="outline" onClick={() => router.push("/resources")}>View Resources</Button>
                  </div>
                </div>
              </div>
            )) : (
              <p className="rounded-md border p-4 text-sm text-muted-foreground">No weak areas detected yet. Attempt quizzes to generate insights.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><History className="size-4 text-primary" /> Quiz History</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Select value={historyTopicFilter} onValueChange={(value) => value && setHistoryTopicFilter(value)}>
              <SelectTrigger><SelectValue placeholder="Filter history" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All topics</SelectItem>
                {[...new Set(quizState.quizHistory.map((item) => item.topic))].map((topic) => <SelectItem key={topic} value={topic}>{topic}</SelectItem>)}
              </SelectContent>
            </Select>
            {filteredHistory.length ? filteredHistory.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-4">
                <div>
                  <p className="font-medium">{item.topic}</p>
                  <p className="text-sm text-muted-foreground">{new Date(item.date).toLocaleString()} - {item.difficulty} - {item.timeTaken}m</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge>{item.score}%</Badge>
                  <Badge variant="secondary">{item.label}</Badge>
                  <Button size="sm" variant="outline" onClick={() => setResult(item)}>Review</Button>
                </div>
              </div>
            )) : (
              <p className="rounded-md border p-4 text-sm text-muted-foreground">No quiz history yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
