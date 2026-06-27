"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brain, ChevronDown, LogOut, Menu, Sparkles, Trash2 } from "lucide-react";
import { Suspense, useEffect, useState } from "react";

import { FacultyDemoGuide } from "@/components/faculty-demo-guide";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navGroups } from "@/data/learning-data";
import { clearSession, deleteAccountData, isAdminUser, isLoggedIn, useLearnWiseUser } from "@/lib/learnwise-client";
import { cn } from "@/lib/utils";

function NavLinks({ compact = false, admin = false }: { compact?: boolean; admin?: boolean }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.label} className="space-y-2">
          {!compact && <p className="px-2 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{group.label}</p>}
          <div className="grid gap-1">
            {group.items.filter((item) => !("adminOnly" in item) || !item.adminOnly || admin).map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition",
                    active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, ready } = useLearnWiseUser();
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (ready && !isLoggedIn()) {
      router.replace("/login");
    }
  }, [ready, router]);

  if (!ready) {
    return <div className="min-h-screen bg-background" />;
  }

  if (!user) {
    return <div className="min-h-screen bg-background" />;
  }

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r bg-card/80 px-4 py-5 backdrop-blur lg:block">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <div className="grid size-10 place-items-center rounded-md bg-primary text-primary-foreground">
            <Brain className="size-5" />
          </div>
          <div>
            <p className="font-semibold leading-tight">LearnWise AI</p>
            <p className="text-xs text-muted-foreground">Decision-first learning</p>
          </div>
        </Link>
        <NavLinks admin={isAdminUser(user)} />
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/85 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger render={<Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation" />}>
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent side="left" className="w-80">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Brain className="size-5" />
                    LearnWise AI
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <NavLinks compact admin={isAdminUser(user)} />
                </div>
              </SheetContent>
            </Sheet>
            <Badge variant="secondary" className="hidden gap-1 md:flex">
              <Sparkles className="size-3" />
              Personalized recommendation system
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="outline" className="h-9 gap-2 px-2 pr-2.5" aria-label="Open profile menu" />
                  }
                >
                  <Avatar className="size-7 border">
                    <AvatarFallback>{initials || "LW"}</AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">{user.name}</span>
                  <ChevronDown className="size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8} className="w-80 p-2">
                  <div className="rounded-md bg-muted/45 p-3">
                    <div className="mb-3 flex items-center gap-3">
                      <Avatar className="size-10 border">
                        <AvatarFallback>{initials || "LW"}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="grid gap-2 text-sm">
                      <div>
                        <p className="text-xs font-medium uppercase text-muted-foreground">Full Name</p>
                        <p className="truncate">{user.name}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase text-muted-foreground">Email</p>
                        <p className="truncate">{user.email}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase text-muted-foreground">Class / Academic Level</p>
                        <p className="truncate">{user.classLevel}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase text-muted-foreground">Selected Goal / Course</p>
                        <p className="truncate">{user.goal}</p>
                      </div>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      clearSession();
                      router.replace("/login");
                    }}
                  >
                    <LogOut className="size-4" />
                    Logout
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                    <Trash2 className="size-4" />
                    Delete Account
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete account?</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to permanently delete your account? This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      deleteAccountData();
                      setDeleteOpen(false);
                      router.replace("/register?deleted=1");
                    }}
                  >
                    Delete Permanently
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 lg:py-8">
          <Suspense fallback={null}>
            <FacultyDemoGuide />
          </Suspense>
          {children}
        </main>
      </div>
    </div>
  );
}
