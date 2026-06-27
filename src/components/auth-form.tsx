"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Brain, CheckCircle2, CircleAlert, ShieldCheck, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { classLevelOptions, getGoalsForClassLevel } from "@/data/learning-data";
import { getUserByEmail, initializeZeroActivity, isAdminUser, saveRegisteredUser, startSession } from "@/lib/learnwise-client";

export function AuthForm({ mode, deleted = false }: { mode: "login" | "register"; deleted?: boolean }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [classLevel, setClassLevel] = useState<string>(classLevelOptions[0]);
  const [goal, setGoal] = useState<string>(getGoalsForClassLevel(classLevelOptions[0])[0]);
  const [message, setMessage] = useState(deleted ? "Account deleted successfully" : "");
  const [error, setError] = useState("");
  const availableGoals = useMemo(() => getGoalsForClassLevel(classLevel), [classLevel]);

  function loginWithCredentials(credentials: { email: string; password: string; adminOnly?: boolean }) {
    setError("");
    setMessage("");
    const registeredUser = getUserByEmail(credentials.email);

    if (!registeredUser || registeredUser.email !== credentials.email.trim().toLowerCase() || registeredUser.password !== credentials.password) {
      setError("Invalid email or password. Please use the account created during registration.");
      return;
    }

    if (credentials.adminOnly && !isAdminUser(registeredUser)) {
      setError("Admin access only.");
      return;
    }

    if (!credentials.adminOnly && isAdminUser(registeredUser)) {
      setError("Please use Admin Login for admin accounts.");
      return;
    }

    startSession(credentials.email);
    setMessage(credentials.adminOnly ? "Admin login successful. Opening Admin Portal..." : "Login successful. Opening dashboard...");
    window.setTimeout(() => router.push(credentials.adminOnly ? "/admin" : "/dashboard"), 300);
  }

  if (!isRegister) {
    return (
      <main className="min-h-screen bg-muted/35 px-4 py-10">
        <div className="mx-auto w-full max-w-5xl">
          <Link href="/" className="mb-6 flex w-fit items-center gap-2">
            <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
              <Brain className="size-4" />
            </span>
            <span className="font-semibold">LearnWise AI</span>
          </Link>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="animate-rise">
              <CardHeader className="space-y-3">
                <div className="grid size-11 place-items-center rounded-md bg-primary/10 text-primary">
                  <UserRound className="size-5" />
                </div>
                <div>
                  <CardTitle>Login as Student</CardTitle>
                  <CardDescription>Use your registered student email and password to continue learning.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <form
                  className="space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    loginWithCredentials({ email, password });
                  }}
                >
                  <div className="space-y-2">
                    <Label htmlFor="student-email">Email</Label>
                    <Input id="student-email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="student@learnwise.demo" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="student-password">Password</Label>
                    <Input id="student-password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="Enter password" required />
                  </div>
                  <Button className="w-full" type="submit">Login as Student</Button>
                </form>
              </CardContent>
            </Card>

            <Card className="animate-rise">
              <CardHeader className="space-y-3">
                <div className="grid size-11 place-items-center rounded-md bg-primary/10 text-primary">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <CardTitle>Login as Admin</CardTitle>
                  <CardDescription>Admin access is restricted to LearnWise management accounts.</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <form
                  className="space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    loginWithCredentials({ email: adminEmail, password: adminPassword, adminOnly: true });
                  }}
                >
                  <div className="space-y-2">
                    <Label htmlFor="admin-email">Admin Email</Label>
                    <Input id="admin-email" value={adminEmail} onChange={(event) => setAdminEmail(event.target.value)} type="email" placeholder="admin@learnwise.ai" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="admin-password">Admin Password</Label>
                    <Input id="admin-password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} type="password" placeholder="Enter admin password" required />
                  </div>
                  <Button className="w-full" type="submit">Login as Admin</Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {message && (
            <div className="mt-5 flex items-center gap-2 rounded-md border bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="size-4" />
              {message}
            </div>
          )}
          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-md border bg-destructive/10 p-3 text-sm text-destructive">
              <CircleAlert className="size-4" />
              {error}
            </div>
          )}
          <p className="mt-5 text-center text-sm text-muted-foreground">
            New to the platform?{" "}
            <Link className="font-medium text-foreground underline-offset-4 hover:underline" href="/register">
              Register
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-muted/35 px-4 py-10">
      <Card className="w-full max-w-md animate-rise">
        <CardHeader className="space-y-3">
          <Link href="/" className="flex w-fit items-center gap-2">
            <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
              <Brain className="size-4" />
            </span>
            <span className="font-semibold">LearnWise AI</span>
          </Link>
          <div>
            <CardTitle>{isRegister ? "Create Free Account" : "Welcome back"}</CardTitle>
            <CardDescription>
              {isRegister
                ? "Set up your student profile and learning goal."
                : "Login with the email and password saved during registration."}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              setMessage("");

              const user = saveRegisteredUser({ name, email, password, classLevel, goal });
              initializeZeroActivity(user);
              setMessage("Registration saved. Redirecting to login...");
              window.setTimeout(() => router.push("/login"), 500);
            }}
          >
            {isRegister && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Musaib Khan" required />
                </div>
                <div className="space-y-2">
                  <Label>Class / Academic Level</Label>
                  <Select
                    value={classLevel}
                    onValueChange={(value) => {
                      if (!value) {
                        return;
                      }

                      setClassLevel(value);
                      setGoal(getGoalsForClassLevel(value)[0]);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {classLevelOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Learning Goal</Label>
                  <Select value={goal} onValueChange={(value) => value && setGoal(value)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availableGoals.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="student@learnwise.demo" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" placeholder="Enter password" required />
            </div>
            {message && (
              <div className="flex items-center gap-2 rounded-md border bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="size-4" />
                {message}
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 rounded-md border bg-destructive/10 p-3 text-sm text-destructive">
                <CircleAlert className="size-4" />
                {error}
              </div>
            )}
            <Button className="w-full" type="submit">
              {isRegister ? "Create account" : "Login"}
            </Button>
          </form>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {isRegister ? "Already have a learning profile?" : "New to the platform?"}{" "}
            <Link className="font-medium text-foreground underline-offset-4 hover:underline" href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Login" : "Register"}
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
