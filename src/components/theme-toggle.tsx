"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <Button variant="outline" size="icon" onClick={toggleTheme} aria-label="Toggle color theme">
      <Icon className="size-4" />
    </Button>
  );
}
