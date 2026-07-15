import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Target, AlertCircle, ExternalLink, BookOpen } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_app/skills")({
  head: () => ({ meta: [{ title: "Skill Gap Analysis — CareerPilot AI" }] }),
  component: Skills,
});

// ── Sirf role names — current skills hardcoded NAHI hain ─────────────
const ROLES = [
  "AI Engineer",
  "Machine Learning Engineer",
  "Deep Learning Engineer",
  "Generative AI Engineer",
  "LLM Engineer",
  "Prompt Engineer",
  "NLP Engineer",
  "Computer Vision Engineer",

  "Data Scientist",
  "Data Analyst",
  "Business Analyst",
  "Data Engineer",
  "Big Data Engineer",
  "BI Developer",

  "Software Engineer",
  "Software Developer",
  "Backend Developer",
  "Frontend Developer",
  "Full Stack Developer",
  "Java Developer",
  "Python Developer",
  "C++ Developer",
  ".NET Developer",
  "PHP Developer",

  "Android Developer",
  "iOS Developer",
  "Flutter Developer",
  "React Native Developer",

  "DevOps Engineer",
  "Cloud Engineer",
  "Cloud Architect",
  "Site Reliability Engineer",
  "Platform Engineer",
  "Infrastructure Engineer",

  "Cybersecurity Analyst",
  "Security Engineer",
  "Ethical Hacker",
  "Network Security Engineer",

  "Database Administrator",
  "Database Engineer",
  "SQL Developer",

  "QA Engineer",
  "Automation Test Engineer",
  "Manual Test Engineer",
  "Performance Test Engineer",

  "UI/UX Designer",
  "Product Designer",

  "System Engineer",
  "Embedded Systems Engineer",
  "IoT Developer",
  "Blockchain Developer",
  "AR/VR Developer",
  "Game Developer",

  "Product Manager",
  "Project Manager",
  "Technical Program Manager",
  "Scrum Master"
];

function Skills() {
  const [role, setRole]             = useState("AI Engineer");
  const [analysis, setAnalysis]     = useState<any>(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [resumeSkills, setResumeSkills] = useState<string[]>([]);

  // ── On mount: localStorage se skills lo ──────────────────────────
  useEffect(() => {
    const raw = localStorage.getItem("resumeSkills");
    console.log("localStorage resumeSkills:", raw); // debug

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setResumeSkills(parsed);
        }
      } catch {
        console.error("Failed to parse resumeSkills from localStorage");
      }
    }
  }, []);

  // ── Analyze handler ───────────────────────────────────────────────
  const handleAnalyze = async () => {
    setError(null);

    // ✅ localStorage se skills lo
    const raw = localStorage.getItem("resumeSkills");

    if (!raw) {
      setError("Resume not analyzed yet. Please go to Resume page and upload your resume first.");
      return;
    }

    let skills: string[] = [];
    try {
      skills = JSON.parse(raw);
    } catch {
      setError("Skills data corrupted. Please re-upload your resume.");
      return;
    }

    if (!Array.isArray(skills) || skills.length === 0) {
      setError("No skills found in resume. Please re-upload and analyze your resume.");
      return;
    }

    console.log("Sending to backend:", { skills, role }); // debug

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/skill-gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills, role }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log("Skill gap response:", result); // debug
      localStorage.setItem(
  "skillGapResult",
  JSON.stringify(result)
);
      setAnalysis(result);
      localStorage.setItem(
        "skillGapResult",
        JSON.stringify(result)
      );

    } catch (err: any) {
      console.error(err);
      setError(
        err.message.includes("Failed to fetch")
          ? "Cannot connect to backend. Make sure FastAPI is running on port 8000."
          : `Error: ${err.message}`
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Safe data extraction ──────────────────────────────────────────
  // Handles both match_percent (new) and match_score (old) key names
  const match          = analysis?.match_percent  ?? analysis?.match_score   ?? 0;
  const currentSkills  = analysis?.current_skills ?? analysis?.matched_skills ?? [];
  const requiredSkills = analysis?.required_skills ?? [];
  const missingSkills  = analysis?.missing_skills  ?? [];
  const learningPaths  = analysis?.learning_paths  ?? [];

  // ── Match bar color ───────────────────────────────────────────────
  const barColor  = match >= 75 ? "bg-green-500"  : match >= 50 ? "bg-yellow-500"  : "bg-red-500";
  const textColor = match >= 75 ? "text-green-500" : match >= 50 ? "text-yellow-500" : "text-red-500";

  return (
    <div className="space-y-6 max-w-6xl">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Skill Gap Analysis</h1>
          <p className="text-muted-foreground mt-1">
            Compare your resume skills with your target role
          </p>
          {/* Show skills found from resume */}
          {resumeSkills.length > 0 && (
            <p className="text-xs text-green-600 mt-1">
              ✅ {resumeSkills.length} skills loaded from your resume
            </p>
          )}
        </div>

        <Select
          value={role}
          onValueChange={(val) => {
            setRole(val);
            setAnalysis(null);  // role change hone pe reset
            setError(null);
          }}
        >
          <SelectTrigger className="w-[250px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>{r}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ── Analyze Button ───────────────────────────────────────────── */}
      <Button onClick={handleAnalyze} disabled={loading}>
        {loading ? "Analyzing..." : "Analyze Skill Gap"}
      </Button>

      {/* ── Error Banner ─────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Something went wrong</p>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* ── Results — only shown after API call ──────────────────────── */}
      {analysis && (
        <>
          {/* Match Score Card */}
          <Card className="glass p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Skill match for</p>
                <p className="text-xl font-semibold">{role}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {currentSkills.length} of {requiredSkills.length} required skills matched
                </p>
              </div>
              <div className={`text-5xl font-bold ${textColor}`}>
                {match}%
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                style={{ width: `${match}%` }}
              />
            </div>

            <p className="mt-3 text-sm text-muted-foreground">
              {match >= 75
                ? "🎯 Great match! You're well-prepared. Focus on remaining skills to stand out."
                : match >= 50
                ? "⚡ Decent foundation. A few more skills and you'll be a strong candidate."
                : "📚 Gap exists but closeable. Follow the learning paths below."}
            </p>
          </Card>

          {/* 3 Skill Columns */}
          <div className="grid md:grid-cols-3 gap-4">

            {/* Current Skills */}
            <Card className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <h3 className="font-semibold">Skills You Have</h3>
                <Badge className="ml-auto bg-green-500/15 text-green-600 border-green-500/30 text-xs">
                  {currentSkills.length}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentSkills.length > 0
                  ? currentSkills.map((s: string) => (
                      <Badge key={s} className="bg-green-500/15 text-green-600 border-green-500/30">
                        {s}
                      </Badge>
                    ))
                  : <p className="text-sm text-muted-foreground">No matching skills found for this role.</p>
                }
              </div>
            </Card>

            {/* Required Skills */}
            <Card className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">Required Skills</h3>
                <Badge className="ml-auto text-xs" variant="outline">
                  {requiredSkills.length}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {requiredSkills.map((s: string) => (
                  <Badge
                    key={s}
                    variant="outline"
                    className={
                      currentSkills.includes(s)
                        ? "opacity-40 line-through"  // already have it
                        : ""
                    }
                  >
                    {s}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Missing Skills */}
            <Card className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <XCircle className="h-4 w-4 text-destructive" />
                <h3 className="font-semibold">Missing Skills</h3>
                <Badge className="ml-auto bg-destructive/15 text-destructive border-destructive/30 text-xs">
                  {missingSkills.length}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {missingSkills.length > 0
                  ? missingSkills.map((s: string) => (
                      <Badge key={s} className="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
                        {s}
                      </Badge>
                    ))
                  : <p className="text-sm text-green-600 font-medium">You have all required skills! 🎉</p>
                }
              </div>
            </Card>

          </div>

          {/* Learning Paths */}
          {missingSkills.length > 0 && (
            <div>
              <h3 className="font-semibold mb-1">Close The Gap</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Curated resources for each missing skill
              </p>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {missingSkills.map((skill: string) => {
                  const path = learningPaths.find((p: any) => p.skill === skill);

                  return (
                    <Card key={skill} className="p-5 hover:-translate-y-1 transition-transform">
                      <div className="flex items-center justify-between mb-3">
                        <div className="h-9 w-9 rounded-lg bg-primary/10 grid place-items-center">
                          <BookOpen className="h-4 w-4 text-primary" />
                        </div>
                        {path?.duration && (
                          <Badge variant="outline" className="text-xs">
                            {path.duration}
                          </Badge>
                        )}
                      </div>

                      <h4 className="font-semibold">{skill}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {path?.resource ?? `Learn ${skill} through projects and guided resources.`}
                      </p>

                      {path?.link ? (
                        <a href={path.link} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="mt-4 w-full gap-2">
                            Start Learning
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </a>
                      ) : (
                        <Button variant="outline" size="sm" className="mt-4 w-full" disabled>
                          Resources coming soon
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Empty State ───────────────────────────────────────────────── */}
      {!analysis && !error && !loading && (
        <Card className="glass p-12 text-center">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-semibold text-lg">Ready to analyze</h3>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">
            {resumeSkills.length > 0
              ? `${resumeSkills.length} skills found in your resume. Select a role and click Analyze.`
              : "Please upload and analyze your resume first, then come back here."
            }
          </p>
        </Card>
      )}

    </div>
  );
}