import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { getUserState } from "@/lib/userState";

export const Route = createFileRoute("/_app/coach")({
  head: () => ({ meta: [{ title: "AI Career Coach — CareerPilot AI" }] }),
  component: Coach,
});

// Suggested prompts differ based on mode
const SUGGESTED_RESUME = [
  "How can I become an AI Engineer?",
  "Create a 90-day roadmap for Data Science.",
  "What skills am I missing for a Machine Learning Engineer role?",
  "Prepare me for an SDE interview.",
];

const SUGGESTED_NO_RESUME = [
  "Create a roadmap to become a Frontend Developer.",
  "How do I prepare for campus placements from scratch?",
  "What is the best career path for a CS fresher?",
  "Give me a 6-month plan to get my first developer job.",
];

type Msg = { id: string; role: "user" | "assistant"; text: string };

function Coach() {
  // Read user mode once on mount
  const [hasResume, setHasResume] = useState(false);

useEffect(() => {
  setHasResume(getUserState().hasResume);
}, []);

  const [messages, setMessages] = useState<Msg[]>([
    {
      id: "1",
      role: "assistant",
      text: hasResume
        ? "Hi 👋 I'm your AI career mentor. Ask me anything — career paths, skill plans, interview prep, project ideas. What should we work on today?"
        : "Hi 👋 I'm your AI career mentor. I'll help you build a personalised roadmap and guide your career journey. Ask me anything about career planning or placement prep!",
    },
  ]);
  const [input, setInput]   = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Pre-fill prompt if coming from dashboard quick-prompt
    const saved = sessionStorage.getItem("coach_initial_prompt");
    if (saved) {
      sessionStorage.removeItem("coach_initial_prompt");
      send(saved);
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const send = async (text: string) => {
    if (!text.trim()) return;

    const userMessage: Msg = { id: crypto.randomUUID(), role: "user", text };
    setMessages((m) => [...m, userMessage]);
    setInput("");
    setTyping(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/career-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const data = await response.json();

      const assistantMessage: Msg = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: data.message,
      };
      setMessages((m) => [...m, assistantMessage]);

      // ── Redirect logic ────────────────────────────────────────────────
      // Resume users → follow backend redirect normally
      // No-resume users → NEVER redirect, just show the answer in chat
      if (hasResume && data.redirect && data.redirect !== "") {
        setTimeout(() => {
          window.location.href = data.redirect;
        }, 1800);
      }
      // No-resume: answer is shown in chat, no redirect ever

    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: "Unable to connect to CareerPilot AI backend. Please make sure FastAPI is running on port 8000.",
        } as Msg,
      ]);
    } finally {
      setTyping(false);
    }
  };

  const suggested = hasResume ? SUGGESTED_RESUME : SUGGESTED_NO_RESUME;

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="h-11 w-11 rounded-xl gradient-bg grid place-items-center glow">
          <Bot className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">AI Career Coach</h1>
          <p className="text-sm text-muted-foreground">
            {hasResume
              ? "Your personal mentor — always on."
              : "Ask me anything about career planning and roadmaps."}
          </p>
        </div>
      </div>

      <Card className="glass flex-1 flex flex-col overflow-hidden">
        {/* Message list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {messages.map((m) => <Bubble key={m.id} msg={m} />)}

          {/* Typing indicator */}
          {typing && (
            <div className="flex items-start gap-3">
              <div className="h-8 w-8 rounded-lg gradient-bg grid place-items-center shrink-0">
                <Bot className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="rounded-2xl bg-card/60 border border-border px-4 py-3 flex gap-1">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse-slow" />
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse-slow" style={{ animationDelay: "0.2s" }} />
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse-slow" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggested prompts */}
        {messages.length <= 1 && (
          <div className="px-6 pb-3">
            <div className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Suggested prompts
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {suggested.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-left text-sm rounded-xl bg-card/60 border border-border px-3 py-2 hover:border-primary/50 transition"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input bar */}
        <form
          className="border-t border-border p-3 flex gap-2"
          onSubmit={(e) => { e.preventDefault(); send(input); }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              hasResume
                ? "Ask anything about your career…"
                : "Ask me to build your roadmap or guide your career…"
            }
            className="flex-1 bg-card/60 border border-border rounded-xl px-4 py-3 outline-none focus:border-primary/50"
          />
          <Button
            type="submit"
            className="gradient-bg text-primary-foreground"
            disabled={!input.trim() || typing}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div className={`h-8 w-8 rounded-lg grid place-items-center shrink-0 ${isUser ? "bg-secondary" : "gradient-bg"}`}>
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4 text-primary-foreground" />}
      </div>
      <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
        isUser ? "bg-primary text-primary-foreground" : "bg-card/60 border border-border"
      }`}>
        {msg.text}
      </div>
    </div>
  );
}