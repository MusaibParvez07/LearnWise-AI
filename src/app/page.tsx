import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Gauge,
  Sparkles,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  { title: "Personalized Roadmaps", icon: Compass },
  { title: "AI Curated Learning Hub", icon: BookOpenCheck },
  { title: "Smart Study Planner", icon: Bell },
  { title: "Quiz & Self Evaluation", icon: ClipboardCheck },
  { title: "Overload Score", icon: Gauge },
  { title: "Progress Analytics", icon: BarChart3 },
];

const goals = ["Class 8-12 learning", "UG skill building", "PG specialization", "Placement preparation"];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 md:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground">
            <Brain className="size-5" />
          </span>
          <span className="font-semibold">LearnWise AI</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link className={buttonVariants({ variant: "ghost" })} href="/login">Login</Link>
          <Link className={buttonVariants()} href="/register">Get Started</Link>
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-88px)] max-w-7xl items-center gap-10 px-4 pb-16 pt-8 md:px-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="animate-rise space-y-8">
          <Badge className="gap-1" variant="secondary">
            <Sparkles className="size-3" />
            Focused learning platform
          </Badge>
          <div className="max-w-3xl space-y-5">
            <h1 className="text-5xl font-semibold tracking-normal md:text-7xl">Stop Searching. Start Learning Smarter.</h1>
            <p className="max-w-2xl text-xl leading-8 text-muted-foreground">
              LearnWise AI helps students avoid information overload by creating personalized roadmaps, curated resources, smart study plans, quizzes, reminders, and progress insights.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link className={buttonVariants({ size: "lg" })} href="/register">
              Get Started
              <ArrowRight className="size-4" />
            </Link>
            <Link className={buttonVariants({ size: "lg", variant: "outline" })} href="/login">
              Login
            </Link>
          </div>
          <div className="grid max-w-3xl gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="transition hover:-translate-y-0.5 hover:shadow-md">
                <CardContent className="flex items-center gap-3 p-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
                    <feature.icon className="size-4" />
                  </span>
                  <span className="text-sm font-medium">{feature.title}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <section className="animate-rise rounded-md border bg-card p-5 shadow-2xl">
          <div className="mb-5">
            <Badge>Essential LearnWise System</Badge>
            <h2 className="mt-4 text-3xl font-semibold">One focused path from goal to progress</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              LearnWise organizes learning decisions into a clear sequence so students know what to study, what to ignore, and how to measure improvement.
            </p>
          </div>
          <div className="grid gap-3">
            {[
              ["1", "Choose class level and learning goal"],
              ["2", "Follow a personalized roadmap"],
              ["3", "Use one curated resource set per topic"],
              ["4", "Evaluate understanding through quizzes"],
              ["5", "Track progress and overload signals"],
            ].map(([step, text]) => (
              <div key={step} className="flex items-center gap-3 rounded-md border bg-background p-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-sm text-primary-foreground">{step}</span>
                <p className="text-sm font-medium">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-md border bg-primary/5 p-4">
            <p className="mb-3 font-medium">Student Goals</p>
            <div className="flex flex-wrap gap-2">
              {goals.map((goal) => (
                <Badge key={goal} variant="outline">{goal}</Badge>
              ))}
            </div>
          </div>
        </section>
      </section>

      <section className="border-t bg-muted/35 px-4 py-14 md:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-semibold">Why LearnWise?</h2>
            <p className="mt-3 text-muted-foreground">Built for students who need clarity, structure, and real progress signals.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              "Reduces confusion caused by too many resources",
              "Guides students step by step",
              "Tracks real learning progress",
              "Helps students stay focused and consistent",
            ].map((point) => (
              <Card key={point}>
                <CardContent className="flex gap-3 p-5">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
                  <p className="text-sm leading-6">{point}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
