import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  FileText, Rocket, CheckCircle2, ArrowRight, Bot,
  ChevronRight, Loader2, Upload, Send, BarChart2,
  Map, Mic, Lightbulb, Brain, BookOpen, Sparkles,
} from "lucide-react";
import { setUserState, getUserState } from "@/lib/userState";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — CareerPilot AI" }] }),
  component: Dashboard,
});

const QUESTIONS = [
  { id: "targetRole",  question: "What role are you targeting?",          placeholder: "e.g. Frontend Developer, Data Scientist, Product Manager" },
  { id: "experience",  question: "What is your current experience level?", placeholder: "e.g. Fresher, 1 year experience, Final year student" },
  { id: "goals",       question: "What is your main goal right now?",      placeholder: "e.g. Get a placement, switch careers, learn new skills" },
];

const QUICK_PROMPTS = [
  "How do I become a Frontend Developer?",
  "Create a 90-day roadmap for Data Science",
  "What skills do I need for product management?",
  "How should I prepare for campus placements?",
];

const FEATURES = [
  { icon: BarChart2, label: "Skill Gap Analysis",  desc: "Find what skills you're missing",       route: "/skills",    color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { icon: Map,       label: "Learning Roadmap",    desc: "Step-by-step plan to your dream job",   route: "/roadmap",   color: "text-amber-400",   bg: "bg-amber-500/10"   },
  { icon: Mic,       label: "Mock Interviews",     desc: "AI-powered interview practice",          route: "/interview", color: "text-pink-400",    bg: "bg-pink-500/10"    },
  { icon: Lightbulb, label: "Project Ideas",       desc: "Portfolio projects for your target role",route: "/projects",  color: "text-orange-400",  bg: "bg-orange-500/10"  },
  { icon: Brain,     label: "Aptitude Practice",   desc: "Sharpen reasoning & quant skills",       route: "/score",     color: "text-cyan-400",    bg: "bg-cyan-500/10"    },
  { icon: BookOpen,  label: "Resources",           desc: "Curated courses & cheat-sheets",         route: "/resources", color: "text-slate-400",   bg: "bg-slate-500/10"   },
];

type Screen = "onboarding" | "questions" | "done";

function Dashboard() {
  const navigate = useNavigate();
  const [screen, setScreen]   = useState<Screen>("onboarding");
  const [step, setStep]       = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState("");
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt]   = useState("");

  const user = getUserState();

  // ── Already chose a mode → show correct dashboard ─────────────────────────
  if (user.modeChosen) {
    if (user.hasResume) return <ResumeDashboard onPrompt={(p) => navigate({ to: "/coach" })} />;
    return <NoResumeDashboard />;
  }

  // ── Onboarding choice ─────────────────────────────────────────────────────
  if (screen === "onboarding") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[85vh] px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card/60 text-xs text-muted-foreground mb-6">
            <Rocket className="h-3 w-3 text-primary" /> Welcome to CareerPilot AI
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-3">Let's build your career path</h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">Tell us where you're starting from and we'll personalise everything for you.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-5 w-full max-w-2xl">
          {/* Has resume */}
          <button
            onClick={() => { setUserState({ hasResume: true, modeChosen: true }); navigate({ to: "/dashboard" }); window.location.reload(); }}
            className="group text-left rounded-2xl border border-border bg-card/60 p-7 hover:border-primary/60 hover:bg-card/80 transition-all duration-200 focus:outline-none"
          >
            <div className="h-12 w-12 rounded-xl bg-primary/10 grid place-items-center mb-5 group-hover:bg-primary/20 transition-colors">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">I have a resume</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">Upload it and unlock your full dashboard — ATS analysis, skill gaps, mock interviews, and more.</p>
            <div className="flex flex-col gap-1.5 mb-6">
              {["Resume Analyzer", "Skill Gap Analysis", "Mock Interviews", "All features unlocked"].map((f) => (
                <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />{f}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-primary">
              Get started <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* No resume */}
          <button
            onClick={() => setScreen("questions")}
            className="group text-left rounded-2xl border border-border bg-card/60 p-7 hover:border-violet-500/60 hover:bg-card/80 transition-all duration-200 focus:outline-none"
          >
            <div className="h-12 w-12 rounded-xl bg-violet-500/10 grid place-items-center mb-5 group-hover:bg-violet-500/20 transition-colors">
              <Bot className="h-6 w-6 text-violet-400" />
            </div>
            <h2 className="text-xl font-semibold mb-2">I don't have a resume</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">No problem. Answer 3 quick questions and our AI Career Coach will map out exactly what to do next.</p>
            <div className="flex flex-col gap-1.5 mb-6">
              {["3 quick questions", "Personalised roadmap generated", "AI Career Coach unlocked"].map((f) => (
                <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />{f}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-violet-400">
              Answer questions <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
      </div>
    );
  }

  // ── Questions flow ────────────────────────────────────────────────────────
  if (screen === "questions") {
    const q = QUESTIONS[step];
    const isLast = step === QUESTIONS.length - 1;
    const handleNext = async () => {
      const updated = { ...answers, [q.id]: current };
      setAnswers(updated);
      setCurrent("");
      if (isLast) {
        setLoading(true);
        setUserState({ hasResume: false, modeChosen: true, targetRole: updated.targetRole, experience: updated.experience, goals: updated.goals });
        await new Promise((r) => setTimeout(r, 1200));
        setLoading(false);
        setScreen("done");
      } else {
        setStep((s) => s + 1);
      }
    };

    return (
      <div className="flex flex-col items-center justify-center min-h-[85vh] px-4">
        <div className="w-full max-w-lg">
          <div className="flex items-center gap-2 mb-8 justify-center">
            {QUESTIONS.map((_, i) => (
              <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === step ? "w-8 bg-primary" : i < step ? "w-2 bg-primary/50" : "w-2 bg-border"}`} />
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-card/60 p-8">
            <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wider">Question {step + 1} of {QUESTIONS.length}</p>
            <h2 className="text-2xl font-bold mb-6">{q.question}</h2>
            <textarea value={current} onChange={(e) => setCurrent(e.target.value)} placeholder={q.placeholder} rows={3}
              className="w-full rounded-xl border border-border bg-background/60 px-4 py-3 text-sm outline-none focus:border-primary/50 resize-none placeholder:text-muted-foreground" />
            <div className="flex items-center justify-between mt-6">
              {step > 0 ? (
                <button onClick={() => { setStep((s) => s - 1); setCurrent(answers[QUESTIONS[step - 1].id] ?? ""); }}
                  className="text-sm text-muted-foreground hover:text-foreground transition">← Back</button>
              ) : <div />}
              <Button onClick={handleNext} disabled={!current.trim() || loading} className="gradient-bg text-primary-foreground gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating roadmap…</>
                  : isLast ? <>Generate my roadmap <ChevronRight className="h-4 w-4" /></>
                  : <>Next <ChevronRight className="h-4 w-4" /></>}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Done screen ───────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-4">
      <div className="text-center max-w-md">
        <div className="h-20 w-20 rounded-2xl gradient-bg grid place-items-center mx-auto mb-6 glow">
          <Rocket className="h-10 w-10 text-primary-foreground" />
        </div>
        <h2 className="text-3xl font-bold mb-3">You're all set! 🎉</h2>
        <p className="text-muted-foreground mb-8">Your personalised career roadmap is ready. Let's get started with your AI Career Coach.</p>
        <Button className="gradient-bg text-primary-foreground gap-2 text-base px-8 py-3" onClick={() => { window.location.href = "/coach"; }}>
          <Bot className="h-5 w-5" /> Open AI Career Coach
        </Button>
      </div>
    </div>
  );
}

// ── Resume user dashboard ─────────────────────────────────────────────────────
function ResumeDashboard({ onPrompt }: { onPrompt: (p: string) => void }) {
  const navigate  = useNavigate();
  const [prompt, setPrompt] = useState("");

  const resetMode = () => {
    localStorage.removeItem("careerpilot_user_state");
    window.dispatchEvent(new Event("userStateChanged"));
    window.location.reload();
  };

  const handlePrompt = (text: string) => {
    sessionStorage.setItem("coach_initial_prompt", text);
    navigate({ to: "/coach" });
  };

  return (
    <div className="space-y-8 max-w-5xl">

      {/* Welcome banner */}
      <div className="rounded-2xl border border-border bg-card/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Welcome back 👋</h1>
          <p className="text-sm text-muted-foreground">All features are unlocked. What would you like to work on today?</p>
        </div>
        <button onClick={resetMode} className="text-xs text-muted-foreground hover:text-foreground transition underline underline-offset-2 shrink-0">
          Switch mode
        </button>
      </div>

      {/* Two main action cards */}
      <div className="grid md:grid-cols-2 gap-5">

        {/* Upload Resume card */}
        <div className="rounded-2xl border border-border bg-card/60 p-7 flex flex-col
  transition-all duration-200 cursor-pointer
  hover:border-indigo-500/50
  hover:shadow-[0_0_20px_rgba(99,102,241,0.15),-4px_0_12px_rgba(99,102,241,0.2)]
  hover:-translate-y-1
  hover:bg-card/80">
  <div className="h-12 w-12 rounded-xl bg-primary/10 grid place-items-center mb-5">
    <Upload className="h-6 w-6 text-primary" />
          </div>
          <h2 className="text-xl font-semibold mb-2">Analyse Your Resume</h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6 flex-1">
            Get your ATS score, find missing keywords, and receive section-by-section feedback to make your resume stand out.
          </p>
          <div className="flex flex-col gap-2 mb-6">
            {["ATS compatibility score", "Missing keyword detection", "Section-wise feedback"].map((f) => (
              <div key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />{f}
              </div>
            ))}
          </div>
          <Button
            className="gradient-bg text-primary-foreground gap-2 w-full"
            onClick={() => navigate({ to: "/resume" })}
          >
            <Upload className="h-4 w-4" /> Upload & Analyse Resume
          </Button>
        </div>

        {/* AI Career Coach card */}
        <div className="rounded-2xl border border-border bg-card/60 p-7 flex flex-col
           transition-all duration-200 cursor-pointer
           hover:border-violet-500/50
           hover:shadow-[0_0_20px_rgba(139,92,246,0.15),-4px_0_12px_rgba(139,92,246,0.2)]
           hover:-translate-y-1
           hover:bg-card/80">
  <div className="h-12 w-12 rounded-xl bg-violet-500/10 grid place-items-center mb-5">
    <Bot className="h-6 w-6 text-violet-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">AI Career Coach</h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
            Ask anything about your career, placement prep, skill gaps, or interview tips. Your personal AI mentor is always on.
          </p>

          {/* Quick prompt chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            {QUICK_PROMPTS.map((p) => (
              <button key={p} onClick={() => handlePrompt(p)}
                className="text-xs rounded-lg border border-border bg-background/60 px-3 py-1.5 hover:border-primary/50 hover:text-primary transition-colors text-left">
                {p}
              </button>
            ))}
          </div>

          {/* Prompt input */}
          <div className="flex gap-2">
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && prompt.trim()) handlePrompt(prompt); }}
              placeholder="Ask anything about your career & placement…"
              className="flex-1 rounded-xl border border-border bg-background/60 px-4 py-2.5 text-sm outline-none focus:border-primary/50 placeholder:text-muted-foreground"
            />
            <Button
              onClick={() => { if (prompt.trim()) handlePrompt(prompt); }}
              disabled={!prompt.trim()}
              className="gradient-bg text-primary-foreground px-3"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Other features grid */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Explore more tools</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {FEATURES.map(({ icon: Icon, label, desc, route, color, bg }) => (
            <button
              key={label}
              onClick={() => navigate({ to: route })}
             className="group text-left rounded-2xl border border-border bg-card/60 p-4
  hover:border-indigo-500/50
  hover:shadow-[0_0_16px_rgba(99,102,241,0.15)]
  hover:-translate-y-1
  transition-all duration-200 flex flex-col gap-3"            >
              <div className={`h-9 w-9 rounded-xl ${bg} grid place-items-center`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div>
                <p className="text-xs font-semibold leading-tight mb-0.5">{label}</p>
                <p className="text-[10px] text-muted-foreground leading-tight hidden lg:block">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── No-resume user dashboard ──────────────────────────────────────────────────
function NoResumeDashboard() {
  const navigate = useNavigate();

  const resetMode = () => {
    localStorage.removeItem("careerpilot_user_state");
    window.dispatchEvent(new Event("userStateChanged"));
    window.location.reload();
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-2xl border border-border bg-card/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1">Good to have you here 👋</h1>
          <p className="text-sm text-muted-foreground">Your AI Career Coach and Roadmap are ready for you.</p>
        </div>
        <button onClick={resetMode} className="text-xs text-muted-foreground hover:text-foreground transition underline underline-offset-2 shrink-0">
          Switch mode
        </button>
      </div>

      <div className="rounded-2xl border border-violet-500/30 bg-violet-500/5 p-6">
        <div className="flex items-center gap-3 mb-2">
          <Bot className="h-5 w-5 text-violet-400" />
          <p className="font-semibold">AI Career Coach is ready</p>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Based on your answers, your personalised roadmap has been prepared. Head to AI Career Coach to get started.
        </p>
        <Button className="gradient-bg text-primary-foreground gap-2" onClick={() => navigate({ to: "/coach" })}>
          <Bot className="h-4 w-4" /> Open AI Career Coach
        </Button>
      </div>

      {/* Nudge to upload resume */}
      <div className="rounded-2xl border border-dashed border-border p-6 flex flex-col sm:flex-row items-center gap-4 bg-card/30">
        <div className="h-12 w-12 rounded-xl bg-primary/10 grid place-items-center shrink-0">
          <Upload className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <p className="font-medium text-sm mb-1">Want to unlock all features?</p>
          <p className="text-xs text-muted-foreground">Upload your resume to access Resume Analyzer, Skill Gap Analysis, Mock Interviews, and more.</p>
        </div>
        <Button variant="outline" className="shrink-0 gap-2" onClick={() => {
          setUserState({ hasResume: true, modeChosen: true });
          window.location.reload();
        }}>
          <Upload className="h-4 w-4" /> Upload Resume
        </Button>
      </div>
    </div>
  );
}