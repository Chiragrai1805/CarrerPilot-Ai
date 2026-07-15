import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Lightbulb, AlertCircle, Clock } from "lucide-react";

export const Route = createFileRoute("/_app/projects")({
  head: () => ({ meta: [{ title: "Project Recommendations — CareerPilot AI" }] }),
  component: Projects,
});

// ── Type matches backend exactly ────────────────────────────────────────
interface Project {
  title:             string;
  description:       string;
  difficulty:        string;   // "Beginner" | "Intermediate" | "Advanced"
  duration:          string;
  tech_stack:        string[];
  skills_practiced:  string[];
  key_features:      string[];
}

function Projects() {
  const [tab, setTab]           = useState("All");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);

  // ── Fetch projects from backend ──────────────────────────────────────
  const generateProjects = async () => {
    setError(null);
    setLoading(true);

    try {
      const skillGap = JSON.parse(localStorage.getItem("skillGapResult") || "{}");

      console.log("Skill gap for projects:", skillGap);

      const response = await fetch("http://127.0.0.1:8000/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role:           skillGap.role           || "Software Engineer",
          current_skills: skillGap.current_skills || [],
          missing_skills: skillGap.missing_skills || [],
        }),
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const data = await response.json();
      console.log("Projects response:", data);

      setProjects(data.projects || []);

    } catch (err: any) {
      console.error("Projects error:", err);
      setError(
        err.message.includes("Failed to fetch")
          ? "Cannot connect to backend. Make sure FastAPI is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  // ✅ Function defined above — useEffect can safely call it now
  useEffect(() => {
    generateProjects();
  }, []);

  // ── Filter by difficulty ─────────────────────────────────────────────
  const filtered = tab === "All"
    ? projects
    : projects.filter(p => p.difficulty === tab);

  const difficultyStyle = (level: string) => {
    if (level === "Beginner")     return "border-success/40 text-success";
    if (level === "Intermediate") return "border-warning/40 text-warning";
    return "border-destructive/40 text-destructive";
  };

  return (
    <div className="space-y-6 max-w-6xl">

      {/* ── Header + Tabs ───────────────────────────────────────────── */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Project Recommendations</h1>
          <p className="text-muted-foreground mt-1">
            Hand-picked portfolio projects for your skill level.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList>
              {["All", "Beginner", "Intermediate", "Advanced"].map((level) => (
                <TabsTrigger key={level} value={level}>{level}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Button onClick={generateProjects} disabled={loading} variant="outline" size="sm">
            {loading ? "Generating..." : "Regenerate"}
          </Button>
        </div>
      </div>

      {/* ── Error Banner ─────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Something went wrong</p>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* ── Loading State ────────────────────────────────────────────── */}
      {loading && (
        <Card className="p-8 text-center">
          <h3 className="font-semibold">AI is generating projects for you</h3>
          <p className="text-muted-foreground mt-2">
            Creating personalized project recommendations based on your skill gap
          </p>
        </Card>
      )}

      {/* ── Empty State ───────────────────────────────────────────────── */}
      {!loading && !error && projects.length === 0 && (
        <Card className="p-8 text-center">
          <h3 className="font-semibold">No projects generated</h3>
          <p className="text-muted-foreground mt-2">
            Click "Regenerate" to see personalized project recommendations
          </p>
        </Card>
      )}

      {/* ── Project Grid ──────────────────────────────────────────────── */}
      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <Card key={p.title} className="glass p-6 flex flex-col hover:-translate-y-1 transition">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-lg gradient-bg grid place-items-center">
                  <Lightbulb className="h-5 w-5 text-primary-foreground" />
                </div>
                <Badge variant="outline" className={`text-xs ${difficultyStyle(p.difficulty)}`}>
                  {p.difficulty}
                </Badge>
              </div>

              <h3 className="font-semibold text-lg mt-4">{p.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{p.description}</p>

              {/* Duration */}
              {p.duration && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-2">
                  <Clock className="h-3.5 w-3.5" />
                  {p.duration}
                </div>
              )}

              {/* Tech stack */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {p.tech_stack?.map(t => (
                  <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                ))}
              </div>

              {/* Skills practiced */}
              {p.skills_practiced?.length > 0 && (
                <div className="mt-4 text-sm text-muted-foreground">
                  <div className="font-medium text-foreground mb-1">You'll practice:</div>
                  <ul className="space-y-0.5">
                    {p.skills_practiced.map(s => <li key={s}>• {s}</li>)}
                  </ul>
                </div>
              )}

              {/* Key features */}
              {p.key_features?.length > 0 && (
                <div className="mt-3 text-sm text-muted-foreground">
                  <div className="font-medium text-foreground mb-1">Key features:</div>
                  <ul className="space-y-0.5">
                    {p.key_features.map(f => <li key={f}>• {f}</li>)}
                  </ul>
                </div>
              )}

              <Button variant="outline" className="mt-5 mt-auto">
                Start project <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
}