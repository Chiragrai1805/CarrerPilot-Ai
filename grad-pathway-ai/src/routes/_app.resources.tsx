import { createFileRoute } from "@tanstack/react-router"
import { useState, useMemo } from "react"
import {
  ExternalLink, Search, X,
  Code2, Brain, Cpu, Sparkles, Network,
  MessageSquare, Globe, Cloud, GitBranch,
} from "lucide-react"

export const Route = createFileRoute("/_app/resources")({
  head: () => ({ meta: [{ title: "Resources — CareerPilot AI" }] }),
  component: Resources,
})

const TAG_COLORS: Record<string, string> = {
  Free:   "bg-green-500/10 text-green-400 border-green-500/20",
  Paid:   "bg-red-500/10 text-red-400 border-red-500/20",
  Course: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  Book:   "bg-amber-500/10 text-amber-400 border-amber-500/20",
  Docs:   "bg-purple-500/10 text-purple-400 border-purple-500/20",
  GitHub: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  Guide:  "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
}

const CATEGORIES = [
  {
    name: "DSA",
    icon: Code2,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    resources: [
      { name: "NeetCode 150",                  url: "https://neetcode.io/practice",                           tag: "Free"   },
      { name: "Striver's SDE Sheet",           url: "https://takeuforward.org/interviews/strivers-sde-sheet", tag: "Free"   },
      { name: "LeetCode Patterns",             url: "https://leetcode.com/explore/",                          tag: "Free"   },
      { name: "Cracking the Coding Interview", url: "https://www.crackingthecodinginterview.com",             tag: "Book"   },
    ],
  },
  {
    name: "Machine Learning",
    icon: Brain,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    resources: [
      { name: "Andrew Ng's ML Specialization", url: "https://www.coursera.org/specializations/machine-learning-introduction", tag: "Course" },
      { name: "Hands-On ML (Aurélien Géron)",  url: "https://www.oreilly.com/library/view/hands-on-machine-learning/9781492032632/", tag: "Book" },
      { name: "Fast.ai Practical ML",          url: "https://course.fast.ai",                                 tag: "Free"   },
      { name: "Scikit-learn docs",             url: "https://scikit-learn.org/stable/user_guide.html",        tag: "Docs"   },
    ],
  },
  {
    name: "Deep Learning",
    icon: Cpu,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    resources: [
      { name: "Deep Learning Specialization", url: "https://www.coursera.org/specializations/deep-learning", tag: "Course" },
      { name: "PyTorch tutorials",            url: "https://pytorch.org/tutorials/",                         tag: "Docs"   },
      { name: "CS231n Stanford",              url: "http://cs231n.stanford.edu",                             tag: "Free"   },
      { name: "Dive into Deep Learning",      url: "https://d2l.ai",                                        tag: "Free"   },
    ],
  },
  {
    name: "Generative AI",
    icon: Sparkles,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    resources: [
      { name: "LangChain docs",   url: "https://python.langchain.com/docs/get_started/introduction", tag: "Docs"   },
      { name: "OpenAI Cookbook",  url: "https://cookbook.openai.com",                                tag: "Free"   },
      { name: "RAG from scratch", url: "https://github.com/langchain-ai/rag-from-scratch",           tag: "GitHub" },
      { name: "Awesome LLM Apps", url: "https://github.com/Shubhamsaboo/awesome-llm-apps",           tag: "GitHub" },
    ],
  },
  {
    name: "System Design",
    icon: Network,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    resources: [
      { name: "Grokking System Design",        url: "https://www.designgurus.io/course/grokking-the-system-design-interview", tag: "Course" },
      { name: "ByteByteGo",                    url: "https://bytebytego.com",                                                 tag: "Paid"   },
      { name: "System Design Primer",          url: "https://github.com/donnemartin/system-design-primer",                   tag: "GitHub" },
      { name: "Designing Data-Intensive Apps", url: "https://dataintensive.net",                                             tag: "Book"   },
    ],
  },
  {
    name: "Interview Prep",
    icon: MessageSquare,
    color: "text-pink-400",
    bg: "bg-pink-500/10",
    resources: [
      { name: "STAR method guide",        url: "https://www.themuse.com/advice/star-interview-method",        tag: "Guide" },
      { name: "Pramp mock interviews",    url: "https://www.pramp.com",                                       tag: "Free"  },
      { name: "Behavioral question bank", url: "https://www.techinterviewhandbook.org/behavioral-interview/", tag: "Free"  },
      { name: "Negotiation 101",          url: "https://www.levels.fyi/blog/salary-negotiation.html",         tag: "Guide" },
    ],
  },
  {
    name: "Web Development",
    icon: Globe,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    resources: [
      { name: "The Odin Project", url: "https://www.theodinproject.com",  tag: "Free" },
      { name: "MDN Web Docs",     url: "https://developer.mozilla.org",   tag: "Docs" },
      { name: "Frontend Masters", url: "https://frontendmasters.com",     tag: "Paid" },
      { name: "Full Stack Open",  url: "https://fullstackopen.com/en/",   tag: "Free" },
    ],
  },
  {
    name: "DevOps & Cloud",
    icon: Cloud,
    color: "text-sky-400",
    bg: "bg-sky-500/10",
    resources: [
      { name: "AWS Free Tier",         url: "https://aws.amazon.com/free/",           tag: "Free" },
      { name: "Docker docs",           url: "https://docs.docker.com/get-started/",   tag: "Docs" },
      { name: "Kubernetes by example", url: "https://kubernetesbyexample.com",        tag: "Free" },
      { name: "The DevOps Handbook",   url: "https://itrevolution.com/product/the-devops-handbook/", tag: "Book" },
    ],
  },
  {
    name: "Data Structures",
    icon: GitBranch,
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    resources: [
      { name: "Visualgo",          url: "https://visualgo.net/en",                         tag: "Free" },
      { name: "CS50 Harvard",      url: "https://cs50.harvard.edu/x/",                     tag: "Free" },
      { name: "GeeksForGeeks DSA", url: "https://www.geeksforgeeks.org/data-structures/",  tag: "Free" },
      { name: "CLRS Book",         url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/", tag: "Book" },
    ],
  },
]

const ALL_TAGS      = ["All", "Free", "Course", "Book", "Docs", "GitHub", "Guide", "Paid"]
const ALL_CATS      = ["All", ...CATEGORIES.map(c => c.name)]

function Resources() {
  const [search,   setSearch]   = useState("")
  const [tag,      setTag]      = useState("All")
  const [category, setCategory] = useState("All")

  const filtered = useMemo(() =>
    CATEGORIES
      .filter(c => category === "All" || c.name === category)
      .map(c => ({
        ...c,
        resources: c.resources.filter(r =>
          (tag === "All" || r.tag === tag) &&
          r.name.toLowerCase().includes(search.toLowerCase())
        ),
      }))
      .filter(c => c.resources.length > 0),
    [search, tag, category]
  )

  const total = filtered.reduce((n, c) => n + c.resources.length, 0)

  return (
    <div className="space-y-6 max-w-6xl">

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Curated Resources</h1>
        <p className="text-muted-foreground mt-1">
          Hand-picked learning materials for every milestone.
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search resources..."
          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border
            bg-card/60 text-sm outline-none focus:border-primary/50
            placeholder:text-muted-foreground"
        />
        {search && (
          <button onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        {ALL_CATS.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
              ${category === c
                ? "bg-primary/10 border-primary/50 text-primary"
                : "bg-card/60 border-border text-muted-foreground hover:border-primary/30"
              }`}>
            {c}
          </button>
        ))}
      </div>

      {/* Tag pills */}
      <div className="flex flex-wrap gap-2 items-center">
        {ALL_TAGS.map(t => (
          <button key={t} onClick={() => setTag(t)}
            className={`px-3 py-1 rounded-full text-xs border transition-all
              ${tag === t
                ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                : "bg-card/40 border-border text-muted-foreground hover:border-indigo-500/30"
              }`}>
            {t}
          </button>
        ))}
        <span className="text-xs text-muted-foreground ml-2">
          {total} resources
        </span>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 space-y-2">
          <p className="text-muted-foreground">No resources found.</p>
          <button
            onClick={() => { setSearch(""); setTag("All"); setCategory("All") }}
            className="text-primary text-sm hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(c => (
            <div key={c.name}
              className="rounded-2xl border border-border bg-card/60 p-6 flex flex-col
                transition-all duration-200 hover:-translate-y-1
                hover:border-indigo-500/40
                hover:shadow-[0_0_20px_rgba(99,102,241,0.12)]"
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className={`h-10 w-10 rounded-lg ${c.bg} grid place-items-center`}>
                  <c.icon className={`h-5 w-5 ${c.color}`} />
                </div>
                <h3 className="font-semibold">{c.name}</h3>
                <span className="ml-auto text-xs px-2 py-0.5 rounded-full
                  border border-border text-muted-foreground bg-card/60">
                  {c.resources.length}
                </span>
              </div>

              {/* Links */}
              <div className="space-y-2 flex-1">
                {c.resources.map(r => (
                  <a key={r.name} href={r.url}
                    target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2
                      rounded-lg bg-card/60 border border-border
                      px-3 py-2.5 text-sm
                      hover:border-indigo-500/40 hover:bg-indigo-500/5
                      hover:text-indigo-300 transition-all duration-150 group"
                  >
                    <span className="truncate">{r.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {r.tag && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border
                          ${TAG_COLORS[r.tag] ?? TAG_COLORS.Guide}`}>
                          {r.tag}
                        </span>
                      )}
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground
                        group-hover:text-indigo-400 transition-colors" />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}