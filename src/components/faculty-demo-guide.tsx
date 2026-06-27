"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Presentation } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const demoSteps = [
  { label: "Problem", href: "/design-thinking", detail: "Frame the lab challenge and learner pain points." },
  { label: "Overload Score", href: "/overload", detail: "Show measurable overload signals." },
  { label: "Roadmap", href: "/roadmap", detail: "Turn noise into sequenced skill paths." },
  { label: "Curated Resources", href: "/resources", detail: "Limit each topic to the strongest few resources." },
  { label: "Progress Tracking", href: "/progress", detail: "Track confidence, completion, and study hours." },
  { label: "Admin Portal", href: "/admin", detail: "Review platform management and user progress oversight." },
];

export function FacultyDemoGuide() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const demoMode = searchParams.get("demo") === "1";

  if (!demoMode) {
    return null;
  }

  const matchedIndex = demoSteps.findIndex((step) => step.href === pathname);
  const currentIndex = matchedIndex >= 0 ? matchedIndex : 0;
  const current = demoSteps[currentIndex];
  const previous = demoSteps[Math.max(currentIndex - 1, 0)];
  const next = demoSteps[Math.min(currentIndex + 1, demoSteps.length - 1)];
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === demoSteps.length - 1;

  return (
    <Card className="mb-5 border-primary/30 bg-primary/5">
      <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <Presentation className="size-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>Faculty Demo Mode</Badge>
              <span className="text-sm text-muted-foreground">
                Step {currentIndex + 1} of {demoSteps.length}
              </span>
            </div>
            <p className="mt-1 font-semibold">{current.label}</p>
            <p className="text-sm text-muted-foreground">{current.detail}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isFirst && (
            <Link href={`${previous.href}?demo=1`} className={cn(buttonVariants({ variant: "outline" }), "gap-1")}>
              <ArrowLeft className="size-4" />
              Previous
            </Link>
          )}
          {isLast && (
            <Link href="/admin" className={cn(buttonVariants({ variant: "secondary" }), "gap-1")}>
              Admin Portal
            </Link>
          )}
          <Link
            href={isLast ? "/dashboard" : `${next.href}?demo=1`}
            className={cn(buttonVariants({ variant: isLast ? "default" : "secondary" }), "gap-1")}
          >
            {isLast ? "Finish demo" : "Next"}
            {!isLast && <ArrowRight className="size-4" />}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
