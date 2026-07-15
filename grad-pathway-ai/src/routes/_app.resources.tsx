import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Code2, Brain, Cpu, Sparkles, Network, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/_app/resources")({
  head: () => ({ meta: [{ title: "Resources — CareerPilot AI" }] }),
  component: Resources,
});

const CATEGORIES = [
  { name: "DSA", icon: Code2, items: ["NeetCode 150", "Striver's SDE Sheet", "LeetCode Patterns", "Cracking the Coding Interview"] },
  { name: "Machine Learning", icon: Brain, items: ["Andrew Ng's ML Specialization", "Hands-On ML (Aurélien Géron)", "Fast.ai Practical ML", "Scikit-learn docs"] },
  { name: "Deep Learning", icon: Cpu, items: ["Deep Learning Specialization", "PyTorch tutorials", "CS231n Stanford", "Dive into Deep Learning"] },
  { name: "Generative AI", icon: Sparkles, items: ["LangChain docs", "OpenAI Cookbook", "RAG from scratch", "Awesome LLM Apps"] },
  { name: "System Design", icon: Network, items: ["Grokking System Design", "ByteByteGo", "System Design Primer", "Designing Data-Intensive Apps"] },
  { name: "Interview Prep", icon: MessageSquare, items: ["STAR method guide", "Pramp mock interviews", "Behavioral question bank", "Negotiation 101"] },
];

function Resources() {
  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold">Curated Resources</h1>
        <p className="text-muted-foreground mt-1">Hand-picked learning materials for every milestone.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CATEGORIES.map(c => (
          <Card key={c.name} className="glass p-6 flex flex-col hover:-translate-y-1 transition">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg gradient-bg grid place-items-center"><c.icon className="h-5 w-5 text-primary-foreground" /></div>
              <h3 className="font-semibold">{c.name}</h3>
              <Badge variant="outline" className="ml-auto text-xs">{c.items.length}</Badge>
            </div>
            <div className="space-y-2 flex-1">
              {c.items.map(it => (
                <a key={it} href="#" className="flex items-center justify-between gap-2 rounded-lg bg-card/60 border border-border px-3 py-2 text-sm hover:border-primary/40 transition">
                  <span className="truncate">{it}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </a>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
