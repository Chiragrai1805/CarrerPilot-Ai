import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Brain, FileText, Target, MessageSquare, TrendingUp, Play, Bot, Zap, Award } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CareerPilot AI — Land Your Dream Job with AI" },
      { name: "description", content: "Your personal AI placement mentor. Resume analysis, skill gap detection, mock interviews, and personalized roadmaps." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
 <Button
  onClick={() =>
    navigate({
      to: "/Login",
    })
  }
>
  Login
</Button>
  return (
    
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 hero-bg pointer-events-none" />

      {/* Nav */}
      <header className="relative z-10 mx-auto max-w-7xl px-6 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl gradient-bg grid place-items-center glow">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-lg">CareerPilot <span className="gradient-text">AI</span></span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
          <a href="#features" className="hover:text-foreground transition">Features</a>
          <a href="#how" className="hover:text-foreground transition">How it works</a>
          <a href="#stats" className="hover:text-foreground transition">Why us</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/Login"><Button variant="ghost" size="sm">Sign in</Button></Link>
          <Link to="/Login"><Button size="sm" className="gradient-bg text-primary-foreground hover:opacity-90">Get Started</Button></Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-muted-foreground mb-8">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          Powered by next-gen AI mentorship
        </div>
        <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[1.05]">
          Land Your Dream Job <br className="hidden md:block" />
          <span className="gradient-text">with AI</span>
        </h1>
        <p className="mt-6 mx-auto max-w-2xl text-lg text-muted-foreground">
          CareerPilot AI helps students analyze resumes, identify skill gaps, prepare for interviews, and generate personalized placement roadmaps — all in one platform.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/Login">
            <Button size="lg" className="gradient-bg text-primary-foreground hover:opacity-90 glow group">
              Get Started <ArrowRight className="ml-1 h-4 w-4 group-hover:translate-x-0.5 transition" />
            </Button>
          </Link>
          <Button size="lg" variant="outline" className="glass">
            <Play className="h-4 w-4 mr-1" /> Watch Demo
          </Button>
        </div>

        {/* Hero illustration */}
        <div className="relative mt-20 mx-auto max-w-5xl">
          <div className="glass rounded-3xl p-2 glow">
            <div className="rounded-2xl bg-card/80 p-8 md:p-12">
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <FloatingCard icon={<Brain className="h-5 w-5" />} title="AI Mentor" subtitle="Always-on coach" delay="0s" />
                <FloatingCard icon={<Target className="h-5 w-5" />} title="92% Match" subtitle="ML Engineer track" delay="0.3s" highlight />
                <FloatingCard icon={<TrendingUp className="h-5 w-5" />} title="+38% Score" subtitle="Last 30 days" delay="0.6s" />
              </div>
              <div className="mt-6 rounded-xl bg-background/60 border border-border p-5 flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg gradient-bg grid place-items-center shrink-0">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">CareerPilot AI</p>
                  <p className="mt-1">Based on your CGPA and projects, you're <span className="text-primary font-semibold">73% ready</span> for SDE roles. Let's close the gap on system design — I've drafted a 6-week plan.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="relative z-10 mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[["50K+", "Students mentored"], ["92%", "Placement rate"], ["1.2M+", "Resumes analyzed"], ["24/7", "AI mentor uptime"]].map(([n, l]) => (
            <div key={l} className="glass rounded-2xl p-6 text-center">
              <div className="text-3xl font-display font-bold gradient-text">{n}</div>
              <div className="text-sm text-muted-foreground mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">Everything you need to <span className="gradient-text">get hired</span></h2>
          <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">A complete toolkit built for students and job seekers serious about their careers.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map(f => (
            <div key={f.title} className="glass rounded-2xl p-6 hover:-translate-y-1 transition-transform">
              <div className="h-11 w-11 rounded-xl gradient-bg grid place-items-center mb-4">{f.icon}</div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 mx-auto max-w-7xl px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold">How it works</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: "01", t: "Tell us about you", d: "Share your CGPA, skills, projects and target role." },
            { n: "02", t: "Get your AI plan", d: "We analyze gaps and build a personalized roadmap." },
            { n: "03", t: "Practice & land offers", d: "Mock interviews, resume polish, and weekly goals." },
          ].map(s => (
            <div key={s.n} className="glass rounded-2xl p-8">
              <div className="text-5xl font-display font-bold gradient-text">{s.n}</div>
              <h3 className="mt-3 font-semibold text-xl">{s.t}</h3>
              <p className="mt-2 text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 py-24 text-center">
        <div className="glass rounded-3xl p-12 glow">
          <h2 className="text-4xl md:text-5xl font-bold">Your dream job is one plan away.</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">Start your personalized placement journey today — no credit card required.</p>
          <Link to="/Login"><Button size="lg" className="mt-8 gradient-bg text-primary-foreground hover:opacity-90 glow">Start free <ArrowRight className="ml-1 h-4 w-4" /></Button></Link>
        </div>
      </section>

      <footer className="relative z-10 mx-auto max-w-7xl px-6 py-10 border-t border-border text-sm text-muted-foreground flex flex-wrap justify-between gap-3">
        <span>© 2026 CareerPilot AI</span>
        <span>Built for ambitious students.</span>
      </footer>
    </div>
  );
}

function FloatingCard({ icon, title, subtitle, delay, highlight }: { icon: React.ReactNode; title: string; subtitle: string; delay: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border border-border p-4 animate-float ${highlight ? "gradient-bg text-primary-foreground" : "bg-background/60"}`} style={{ animationDelay: delay }}>
      <div className="flex items-center gap-2">
        <div className={`h-8 w-8 rounded-lg grid place-items-center ${highlight ? "bg-white/20" : "bg-primary/15 text-primary"}`}>{icon}</div>
        <div>
          <div className="font-semibold leading-none">{title}</div>
          <div className={`text-xs mt-1 ${highlight ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{subtitle}</div>
        </div>
      </div>
    </div>
  );
}

const features = [
  { icon: <Brain className="h-5 w-5 text-primary-foreground" />, title: "AI Career Coach", desc: "ChatGPT-style mentor available 24/7 to plan your career journey." },
  { icon: <FileText className="h-5 w-5 text-primary-foreground" />, title: "Resume Analyzer", desc: "ATS scoring, missing keywords, and section-by-section feedback." },
  { icon: <Target className="h-5 w-5 text-primary-foreground" />, title: "Skill Gap Analysis", desc: "Compare your skills to your dream role and close the gap." },
  { icon: <TrendingUp className="h-5 w-5 text-primary-foreground" />, title: "Learning Roadmap", desc: "Month-by-month timeline tailored to your target career." },
  { icon: <MessageSquare className="h-5 w-5 text-primary-foreground" />, title: "Mock Interviews", desc: "HR, technical, AI/ML, and DSA rounds with detailed feedback." },
  { icon: <Award className="h-5 w-5 text-primary-foreground" />, title: "Aptitude Score", desc: "A real-time readiness score that reflects your true progress." },
  { icon: <Zap className="h-5 w-5 text-primary-foreground" />, title: "Project Recommender", desc: "Get matched with portfolio projects that recruiters love." },
  { icon: <Sparkles className="h-5 w-5 text-primary-foreground" />, title: "Weekly Goals", desc: "Smart goals & motivational insights to keep you on track." },
];
