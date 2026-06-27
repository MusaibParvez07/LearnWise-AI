import { BadgeCheck, BookOpenCheck, ClipboardCheck, Goal, Lightbulb, Search } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const dtlStages = [
  {
    title: "Empathize",
    points: [
      "User interviews with students, teachers/professors, parents, and content providers were considered during research.",
      "A Google Form survey was shared among students.",
      "Key pain points identified: confusion, too many resources, reduced productivity, and frequent switching.",
    ],
    icon: Search,
  },
  {
    title: "Define",
    points: [
      "Problem Statement: Information Overload in Digital Learning Environments Affecting Student Decision-Making and Productivity.",
      "Root causes: excessive content, lack of guidance, unstructured learning, and poor resource filtering.",
    ],
    icon: Goal,
  },
  {
    title: "Ideate",
    points: [
      "AI resource recommendation",
      "Personalized roadmap",
      "Smart study planner",
      "Progress dashboard",
      "Overload score",
      "Quiz and self-evaluation",
    ],
    icon: Lightbulb,
  },
  {
    title: "Solution Build",
    points: [
      "LearnWise AI includes registration/login, dashboard, roadmap, curated resource hub, smart planner, overload score, quiz, reminders, progress analytics, and admin portal.",
    ],
    icon: BadgeCheck,
  },
  {
    title: "Test",
    points: [
      "Register user, select class and goal, follow roadmap, open resources, attempt quiz, complete tasks, track progress, and review overload score.",
    ],
    icon: ClipboardCheck,
  },
];

const aboutSections = [
  {
    title: "What is LearnWise?",
    points: ["LearnWise AI is a personalized learning platform designed to help students reduce information overload and follow structured learning paths."],
  },
  {
    title: "Problem It Solves",
    points: ["Students often waste time searching through too many online resources and struggle to decide what to learn next."],
  },
  {
    title: "Who It Helps",
    points: ["School students from Class 8 to 12", "UG learners", "PG learners", "Placement-focused students", "Skill development learners"],
  },
  {
    title: "Core Features",
    points: [
      "Registration and goal-based personalization",
      "Student dashboard",
      "Information overload score",
      "Personalized learning roadmap",
      "AI Curated Learning Hub",
      "Smart Study Planner",
      "Quiz & Self Evaluation",
      "Smart Reminders",
      "Progress tracking",
      "Weekly analytics",
      "Admin Portal",
    ],
  },
  {
    title: "How It Works",
    points: [
      "Step 1: Student registers",
      "Step 2: Selects class level and learning goal",
      "Step 3: LearnWise generates roadmap",
      "Step 4: Student follows curated resources",
      "Step 5: Quiz checks understanding",
      "Step 6: Planner guides daily tasks",
      "Step 7: Progress and analytics show improvement",
    ],
  },
  {
    title: "How It Helps Students",
    points: ["Reduces confusion", "Saves search time", "Improves consistency", "Encourages focused learning", "Tracks real progress", "Helps students achieve academic, skill, and placement goals"],
  },
  {
    title: "Technology Used",
    points: ["Next.js", "React", "TypeScript", "Tailwind CSS", "localStorage for current version", "Future scope: backend database and deployed web app"],
  },
  {
    title: "Future Scope",
    points: ["Backend database", "Real AI recommendation engine", "Mobile app", "Mentor dashboard", "Cloud deployment", "Notifications"],
  },
];

export default function DesignThinkingPage() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="DTL Flow"
        title="Information overload in digital learning environments"
        description="A brief, presentation-ready flow of how LearnWise AI addresses learner confusion and productivity loss."
      />

      <div className="grid gap-4">
        {dtlStages.map((stage, index) => (
          <Card key={stage.title} className="animate-rise">
            <CardContent className="grid gap-4 p-5 md:grid-cols-[90px_1fr] md:items-start">
              <div className="grid size-14 place-items-center rounded-md bg-primary text-primary-foreground">
                <stage.icon className="size-6" />
              </div>
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <Badge>Stage {index + 1}</Badge>
                  <h2 className="text-xl font-semibold">{stage.title}</h2>
                </div>
                <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
                  {stage.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="mt-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-md bg-primary/10 text-primary">
            <BookOpenCheck className="size-5" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold">About LearnWise</h2>
            <p className="text-sm text-muted-foreground">A-Z explanation of the platform for presentations and review.</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {aboutSections.map((section) => (
            <Card key={section.title}>
              <CardHeader>
                <CardTitle className="text-base">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
                  {section.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
