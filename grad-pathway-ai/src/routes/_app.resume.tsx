import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from "recharts";

export const Route = createFileRoute("/_app/resume")({
  head: () => ({ meta: [{ title: "Resume Analyzer — CareerPilot AI" }] }),
  component: Resume,
});

function Resume() {
  const [analyzed, setAnalyzed] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    setFileName(f.name);
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", f);

    try {
      const response = await fetch("http://127.0.0.1:8000/upload-resume", {
        method: "POST",
        body: formData,
        // ⚠️ NO Content-Type header — browser sets it automatically for FormData
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      // ✅ DEBUG: full response dekho
      console.log("Backend full response:", data);

      // ✅ FIXED: data.found_skills — NOT data.data.found_skills
      setAnalysis(data.data);
      localStorage.setItem(
        "resumeAnalysis",
        JSON.stringify(data.data)
      );
      setAnalyzed(true);

      // ✅ Skills localStorage mein save karo (skills page use karega)
     if (data.data?.found_skills) {
  localStorage.setItem(
    "resumeSkills",
    JSON.stringify(data.data.found_skills)
  );
  console.log("✅ Saved skills:", data.data.found_skills);
} else {
        console.warn("⚠️ found_skills not in response:", data);
      }

    } catch (err: any) {
      console.error("Upload error:", err);
      setError(err.message.includes("Failed to fetch")
        ? "Cannot connect to backend. Make sure FastAPI is running on port 8000."
        : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold">Resume Analyzer</h1>
        <p className="text-muted-foreground mt-1">ATS score, missing keywords, and section-by-section feedback.</p>
      </div>

      {/* ── Error Banner ───────────────────────────────────────────── */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Upload failed</p>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
        </div>
      )}

      {!analyzed ? (
        /* ── Upload Card ─────────────────────────────────────────── */
        <Card className="glass p-10">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl py-16 cursor-pointer hover:border-primary/50 transition">
            <div className="h-14 w-14 rounded-2xl gradient-bg grid place-items-center mb-4 glow">
              <Upload className="h-6 w-6 text-primary-foreground" />
            </div>
            <h3 className="font-semibold text-lg">Upload your resume</h3>
            <p className="text-sm text-muted-foreground mt-1">PDF up to 10MB</p>

            {/* ✅ FIXED: onChange now calls handleFileUpload */}
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileUpload}
            />

            {loading ? (
              <p className="text-sm text-primary mt-3 animate-pulse">Analyzing resume...</p>
            ) : (
              <Button
                className="mt-6 gradient-bg text-primary-foreground"
                type="button"
                onClick={(e) => (e.currentTarget.previousElementSibling as HTMLInputElement)?.click()}
              >
                Choose file
              </Button>
            )}

            {fileName && !loading && (
              <p className="text-xs text-muted-foreground mt-3">📄 {fileName}</p>
            )}
          </label>
        </Card>

      ) : (
        /* ── Results ─────────────────────────────────────────────── */
        <>
          {/* Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ScoreCard
              label="ATS Score"
              value={analysis?.ats_score ?? 0}
              color="oklch(0.72 0.18 285)"
            />
            <ScoreCard
              label="Resume Strength"
              value={analysis?.strength_score ?? 0}
              color="oklch(0.78 0.16 220)"
            />
            <ScoreCard
              label="Keyword Match"
              value={analysis?.keyword_score ?? 0}
              color="oklch(0.78 0.18 160)"
            />
          </div>

          {/* Found Skills */}
          {analysis?.found_skills?.length > 0 && (
            <Card className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <h3 className="font-semibold">Skills Found in Resume</h3>
                <Badge className="ml-auto bg-green-500/15 text-green-600 border-green-500/30 text-xs">
                  {analysis.found_skills.length}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.found_skills.map((skill: string) => (
                  <Badge key={skill} className="bg-green-500/15 text-green-600 border-green-500/30">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>
          )}

          {/* Missing Keywords + Suggestions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle className="h-4 w-4 text-warning" />
                <h3 className="font-semibold">Missing Keywords</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis?.missing_keywords?.map((k: string) => (
                  <Badge key={k} variant="outline" className="border-warning/40 text-warning bg-warning/10">
                    {k}
                  </Badge>
                ))}
              </div>
            </Card>

            <Card className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-4 w-4 text-primary" />
                <h3 className="font-semibold">AI Suggestions</h3>
              </div>
              <ul className="space-y-2 text-sm">
                {analysis?.suggestions?.map((s: string) => (
                  <li key={s} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Section-wise feedback */}
          <Card className="glass p-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" /> Section-wise Feedback
            </h3>
            <div className="space-y-3">
              {[
                { s: "Summary",    g: 6, msg: "Concise but generic. Mention your target role and best 1 metric." },
                { s: "Experience", g: 8, msg: "Strong impact verbs. Add measurable outcomes to 2 of 4 bullets." },
                { s: "Projects",   g: 9, msg: "Excellent — well-scoped, technical depth shows." },
                { s: "Skills",     g: 5, msg: "Missing modern tooling. Add Docker, K8s, CI/CD." },
                { s: "Education",  g: 9, msg: "Clean and complete." },
              ].map(({ s, g, msg }) => (
                <div key={s} className="flex items-center gap-4 rounded-xl bg-card/60 border border-border p-4">
                  <div className={`h-10 w-10 rounded-lg grid place-items-center font-bold ${
                    g >= 8 ? "bg-success/15 text-success"
                    : g >= 6 ? "bg-warning/15 text-warning"
                    : "bg-destructive/15 text-destructive"
                  }`}>
                    {g}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{s}</div>
                    <div className="text-sm text-muted-foreground">{msg}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Upload another */}
          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setAnalyzed(false);
                setFileName(null);
                setAnalysis(null);
                setError(null);
              }}
            >
              Upload another resume
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function ScoreCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <Card className="glass p-6 flex items-center gap-5">
      <div className="h-28 w-28 relative shrink-0">
        <ResponsiveContainer>
          <RadialBarChart
            innerRadius="75%"
            outerRadius="100%"
            data={[{ value, fill: color }]}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="value" cornerRadius={20} background={{ fill: "oklch(0.27 0.03 270)" }} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-2xl font-display font-bold">{value}</div>
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div className="text-lg font-semibold">
          {value >= 80 ? "Excellent" : value >= 65 ? "Good" : "Needs work"}
        </div>
      </div>
    </Card>
  );
}