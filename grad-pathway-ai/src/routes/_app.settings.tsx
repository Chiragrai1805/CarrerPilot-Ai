import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { User, GraduationCap, Target, Loader2, CheckCircle2 } from "lucide-react";
import { setUserState } from "@/lib/userState";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — CareerPilot AI" }] }),
  component: Settings,
});

const API = "http://127.0.0.1:8000";
const USER_ID = 1; // Replace with actual auth user id when auth is ready

const CAREER_PATHS = [
  "AI Engineer", "Machine Learning Engineer", "Data Scientist",
  "Software Engineer", "Backend Developer", "Frontend Developer",
  "Full Stack Developer", "DevOps Engineer", "Product Manager",
];

interface ProfileData {
  name:            string;
  college:         string;
  branch:          string;
  current_year:    string;
  cgpa:            string;
  leetcode_solved: string;
  career_path:     string;
  skills:          string;
  experience:      string;
}
const EMPTY: ProfileData = {
  name:            "",
  college:         "",
  branch:          "",
  current_year:    "3",
  cgpa:            "",
  leetcode_solved: "",
  career_path:     "Software Engineer",
  skills:          "",
  experience:      "",
};

function Settings() {
  const [form, setForm]       = useState<ProfileData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [changed, setChanged] = useState(false);

  // ── Load profile on mount ─────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API}/profile/${USER_ID}`)
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setForm({
            name:            res.data.name            ?? "",
            college:         res.data.college         ?? "",
            branch:          res.data.branch          ?? "",
            current_year:    res.data.current_year    ?? "3",
            cgpa:            res.data.cgpa?.toString() ?? "",
            leetcode_solved: res.data.leetcode_solved?.toString() ?? "",
            career_path:     res.data.career_path     ?? "Software Engineer",
            skills:          res.data.skills          ?? "",
            experience:      res.data.experience      ?? "",
          });
        }
      })
      .catch(() => {
        // Backend not available — use localStorage fallback
        const saved = localStorage.getItem("careerpilot_profile");
        if (saved) setForm(JSON.parse(saved));
      })
      .finally(() => setLoading(false));
  }, []);

  const set = (key: keyof ProfileData, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setChanged(true);
    setSaved(false);
  };

  // ── Save profile ──────────────────────────────────────────────────────────
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    // Always save to localStorage as fallback
    localStorage.setItem("careerpilot_profile", JSON.stringify(form));
    try {
      const res = await fetch(`${API}/profile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id:         USER_ID,
          name:            form.name,
          college:         form.college,
          branch:          form.branch,
          current_year:    form.current_year,
          cgpa:            form.cgpa ? parseFloat(form.cgpa) : null,
          leetcode_solved: form.leetcode_solved ? parseInt(form.leetcode_solved) : null,
          career_path:     form.career_path,
          skills:          form.skills,
          experience:      form.experience,
        }),
      });
      const data = await res.json();
      if (data.success) {
        // ── Sync name to userState so avatar updates instantly ──
        if (form.name) setUserState({ name: form.name });
        window.dispatchEvent(new Event("profileSaved"));
        toast.success("Profile saved!", { description: "Your AI mentor will recalibrate based on your updated profile." });
        setSaved(true);
        setChanged(false);
      } else {
        throw new Error("Save failed");
      }
    } catch {
      // Saved to localStorage at least
      if (form.name) setUserState({ name: form.name });
      window.dispatchEvent(new Event("profileSaved"));
      toast.success("Profile saved locally!", { description: "Connect your backend to sync across devices." });
      setSaved(true);
      setChanged(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm">Loading your profile…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold">Profile & Settings</h1>
          <p className="text-muted-foreground mt-1">Keep this fresh — your AI plan adapts to it.</p>
        </div>
        {saved && !changed && (
          <div className="flex items-center gap-1.5 text-emerald-500 text-sm font-medium">
            <CheckCircle2 className="h-4 w-4" /> Saved
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-5">

        {/* About you */}
        <Card className="glass p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-8 w-8 rounded-lg bg-primary/10 grid place-items-center">
              <User className="h-4 w-4 text-primary" />
            </div>
            <h3 className="font-semibold">About you</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Name" value={form.name} onChange={(v) => set("name", v)} placeholder="Your full name" />
            <Field label="College" value={form.college} onChange={(v) => set("college", v)} placeholder="Your college name" />
            <Field label="Branch" value={form.branch} onChange={(v) => set("branch", v)} placeholder="e.g. Computer Science" />

            <div className="space-y-2">
              <Label>Current Year</Label>
              <Select value={form.current_year} onValueChange={(v) => set("current_year", v)}>
                <SelectTrigger className="bg-card/60">
                  <SelectValue placeholder="Select year" />
                </SelectTrigger>
                <SelectContent>
                  {["1", "2", "3", "4"].map((y) => (
                    <SelectItem key={y} value={y}>Year {y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Field label="CGPA" type="number" value={form.cgpa} onChange={(v) => set("cgpa", v)}
              placeholder="e.g. 8.5" min="0" max="10" step="0.01" />
            <Field label="LeetCode Solved" type="number" value={form.leetcode_solved}
              onChange={(v) => set("leetcode_solved", v)} placeholder="e.g. 250" min="0" />
          </div>
        </Card>

        {/* Career goals */}
        <Card className="glass p-6 space-y-5">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-8 w-8 rounded-lg bg-violet-500/10 grid place-items-center">
              <Target className="h-4 w-4 text-violet-400" />
            </div>
            <h3 className="font-semibold">Career goals</h3>
          </div>

          <div className="space-y-2">
            <Label>Preferred Career Path</Label>
            <Select value={form.career_path} onValueChange={(v) => set("career_path", v)}>
              <SelectTrigger className="bg-card/60">
                <SelectValue placeholder="Select career path" />
              </SelectTrigger>
              <SelectContent>
                {CAREER_PATHS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Skills <span className="text-muted-foreground text-xs">(comma separated)</span></Label>
            <Textarea
              className="bg-card/60 resize-none"
              rows={3}
              value={form.skills}
              onChange={(e) => set("skills", e.target.value)}
              placeholder="e.g. Python, React, SQL, Machine Learning, Git"
            />
          </div>

          <div className="space-y-2">
            <Label>Internship / Project Experience</Label>
            <Textarea
              className="bg-card/60 resize-none"
              rows={4}
              value={form.experience}
              onChange={(e) => set("experience", e.target.value)}
              placeholder="Describe your internships, projects, or work experience…"
            />
          </div>
        </Card>

        {/* Academic performance visual */}
        {(form.cgpa || form.leetcode_solved) && (
          <Card className="glass p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/10 grid place-items-center">
                <GraduationCap className="h-4 w-4 text-emerald-400" />
              </div>
              <h3 className="font-semibold">Academic snapshot</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {form.cgpa && (
                <StatCard label="CGPA" value={form.cgpa} max="10" color="text-emerald-400" />
              )}
              {form.leetcode_solved && (
                <StatCard label="LeetCode" value={form.leetcode_solved} suffix="solved" color="text-amber-400" />
              )}
              {form.current_year && (
                <StatCard label="Year" value={`Year ${form.current_year}`} color="text-blue-400" />
              )}
              {form.career_path && (
                <StatCard label="Target Role" value={form.career_path} color="text-violet-400" small />
              )}
            </div>
          </Card>
        )}

        {/* Save button */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {changed ? "⚠️ You have unsaved changes" : ""}
          </p>
          <Button
            type="submit"
            className="gradient-bg text-primary-foreground gap-2 px-8"
            disabled={saving}
          >
            {saving ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
            ) : (
              "Save changes"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

// ── Field component ───────────────────────────────────────────────────────────
function Field({
  label, value, onChange, placeholder, type = "text", ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  [key: string]: any;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-card/60"
        {...rest}
      />
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, max, suffix, color, small }: {
  label: string; value: string; max?: string;
  suffix?: string; color: string; small?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/40 p-4 text-center">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className={`font-bold ${small ? "text-sm" : "text-2xl"} ${color}`}>
        {value}{max ? <span className="text-xs text-muted-foreground font-normal">/{max}</span> : ""}
        {suffix ? <span className="text-xs text-muted-foreground font-normal ml-1">{suffix}</span> : ""}
      </p>
    </div>
  );
}

