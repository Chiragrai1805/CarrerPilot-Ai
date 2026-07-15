import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Calculator, Brain, BookOpen, BarChart3, Building2,
  ChevronLeft, ChevronRight, Loader2, AlertCircle,
  CheckCircle2, XCircle, RotateCcw, Trophy, Target
} from "lucide-react";

export const Route = createFileRoute("/_app/aptitude")({
  head: () => ({ meta: [{ title: "Aptitude & OA Practice — CareerPilot AI" }] }),
  component: Aptitude,
});

// ── Types ──────────────────────────────────────────────────────────────
interface Question {
  question:       string;
  options:        string[];
  correct_answer: string;
  explanation:    string;
}

interface AptitudeResponse {
  questions: Question[];
}

type ViewState = "categories" | "topics" | "quiz" | "results";

// ── Category Data ─────────────────────────────────────────────────────
const CATEGORIES = [
  {
    key: "Quantitative Aptitude",
    icon: Calculator,
    color: "blue",
    description: "Numbers, calculations, and problem-solving speed",
    topics: ["Percentage", "Probability", "Profit & Loss", "Ratio & Proportion", "Time & Work", "Statistics"],
  },
  {
    key: "Logical Reasoning",
    icon: Brain,
    color: "purple",
    description: "Pattern recognition and logical deduction",
    topics: ["Blood Relations", "Coding-Decoding", "Syllogism", "Puzzles"],
  },
  {
    key: "Verbal Ability",
    icon: BookOpen,
    color: "green",
    description: "Language, grammar, and comprehension",
    topics: ["Grammar", "Vocabulary", "Reading Comprehension"],
  },
  {
    key: "Data Interpretation",
    icon: BarChart3,
    color: "orange",
    description: "Reading and analyzing data visualizations",
    topics: ["Bar Graph", "Pie Chart", "Table DI"],
  },
  {
    key: "Company OA",
    icon: Building2,
    color: "red",
    description: "Real placement test patterns by company",
    topics: ["TCS NQT", "Infosys", "Accenture", "Capgemini", "Amazon OA"],
  },
];

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  blue:   { bg: "bg-blue-500/10",   text: "text-blue-500",   border: "border-blue-500/30" },
  purple: { bg: "bg-purple-500/10", text: "text-purple-500", border: "border-purple-500/30" },
  green:  { bg: "bg-green-500/10",  text: "text-green-500",  border: "border-green-500/30" },
  orange: { bg: "bg-orange-500/10", text: "text-orange-500", border: "border-orange-500/30" },
  red:    { bg: "bg-red-500/10",    text: "text-red-500",    border: "border-red-500/30" },
};

function Aptitude() {
  // ── Navigation state ────────────────────────────────────────────────
  const [view, setView]                   = useState<ViewState>("categories");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  // ── Quiz data state ──────────────────────────────────────────────────
  const [questions, setQuestions]         = useState<Question[]>([]);
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState<string | null>(null);

  // ── Quiz progress state ──────────────────────────────────────────────
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [score, setScore]                 = useState(0);

  // ── Fetch questions from backend ─────────────────────────────────────
  const fetchQuestions = async (category: string, topic: string) => {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/aptitude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, topic }),
      });

      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      const data: AptitudeResponse = await response.json();
      console.log("Aptitude data:", data);

      if (!data.questions || data.questions.length === 0) {
        throw new Error("No questions received. Please try again.");
      }

      setQuestions(data.questions);
      setCurrentQuestion(0);
      setSelectedAnswers({});
      setScore(0);
      setView("quiz");

    } catch (err: any) {
      console.error(err);
      setError(
        err.message.includes("Failed to fetch")
          ? "Cannot connect to backend. Make sure FastAPI is running on port 8000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Handlers ───────────────────────────────────────────────────────
  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setView("topics");
  };

  const handleTopicClick = (topic: string) => {
    setSelectedTopic(topic);
    fetchQuestions(selectedCategory!, topic);
  };

  const handleSelectAnswer = (option: string) => {
    setSelectedAnswers(prev => ({ ...prev, [currentQuestion]: option }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmitTest = () => {
    let correctCount = 0;
    questions.forEach((q, i) => {
      if (selectedAnswers[i] === q.correct_answer) correctCount++;
    });
    setScore(correctCount);
    setView("results");
  };

  const handleRetakeTest = () => {
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setScore(0);
    setView("categories");
    setSelectedCategory(null);
    setSelectedTopic(null);
    setQuestions([]);
  };

  const handleBackToCategories = () => {
    setView("categories");
    setSelectedCategory(null);
  };

  // ── Derived values ────────────────────────────────────────────────
  const answeredCount = Object.keys(selectedAnswers).length;
  const accuracy = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const wrongCount = questions.length - score;

  // ══════════════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6 max-w-5xl">

      {/* ── Header ──────────────────────────────────────────────────── */}
      {view === "categories" && (
        <div>
          <h1 className="text-3xl font-bold">Aptitude & OA Practice Hub</h1>
          <p className="text-muted-foreground mt-1">
            Practice real placement test patterns across every category.
          </p>
        </div>
      )}

      {/* ── Error Banner ─────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-medium">Something went wrong</p>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="text-lg leading-none">×</button>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          VIEW 1: CATEGORIES
      ═══════════════════════════════════════════════════════════════ */}
      {view === "categories" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const colors = COLOR_MAP[cat.color];
            return (
              <Card
                key={cat.key}
                className="glass p-6 cursor-pointer hover:-translate-y-1 transition-transform"
                onClick={() => handleCategoryClick(cat.key)}
              >
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-xl ${colors.bg} grid place-items-center shrink-0`}>
                    <Icon className={`h-6 w-6 ${colors.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg">{cat.key}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{cat.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {cat.topics.length} topics available
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0 mt-2" />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          VIEW 2: TOPICS
      ═══════════════════════════════════════════════════════════════ */}
      {view === "topics" && selectedCategory && (
        <div className="space-y-4">
          <Button variant="ghost" size="sm" onClick={handleBackToCategories}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back to categories
          </Button>

          <div>
            <h2 className="text-2xl font-bold">{selectedCategory}</h2>
            <p className="text-muted-foreground mt-1">Choose a topic to start practicing</p>
          </div>

          {loading ? (
            <Card className="glass p-12 text-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
              <p className="font-semibold">Generating {selectedTopic} questions...</p>
              <p className="text-sm text-muted-foreground mt-1">This usually takes a few seconds</p>
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CATEGORIES.find(c => c.key === selectedCategory)?.topics.map((topic) => (
                <Button
                  key={topic}
                  variant="outline"
                  className="h-auto py-4 px-4 justify-start text-left"
                  onClick={() => handleTopicClick(topic)}
                >
                  <Target className="h-4 w-4 mr-2 shrink-0" />
                  <span className="truncate">{topic}</span>
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          VIEW 3: QUIZ
      ═══════════════════════════════════════════════════════════════ */}
      {view === "quiz" && questions.length > 0 && (
        <div className="space-y-4">

          {/* Progress header */}
          <div className="flex items-center justify-between">
            <div>
              <Badge variant="outline">{selectedCategory} · {selectedTopic}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {answeredCount} of {questions.length} answered
            </p>
          </div>

          <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />

          {/* Question Card */}
          <Card className="glass p-6 md:p-8">
            <Badge variant="outline" className="mb-4">
              Question {currentQuestion + 1} of {questions.length}
            </Badge>

            <h3 className="text-lg md:text-xl font-semibold leading-relaxed mb-6">
              {questions[currentQuestion].question}
            </h3>

            <div className="space-y-3">
              {questions[currentQuestion].options.map((option, i) => {
                const isSelected = selectedAnswers[currentQuestion] === option;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelectAnswer(option)}
                    className={`w-full text-left p-4 rounded-xl border transition flex items-center
                      ${isSelected
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border bg-card/60 hover:bg-card/90"
                      }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center h-6 w-6 rounded-full border mr-3 text-xs font-semibold shrink-0
                        ${isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    {option}
                  </button>
                );
              })}
            </div>

            {/* Navigation */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 0}>
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>

              {currentQuestion < questions.length - 1 ? (
                <Button onClick={handleNext}>
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button
                  className="gradient-bg text-primary-foreground"
                  onClick={handleSubmitTest}
                  disabled={answeredCount < questions.length}
                >
                  Submit Test
                </Button>
              )}

              {answeredCount < questions.length && currentQuestion === questions.length - 1 && (
                <span className="text-xs text-muted-foreground">
                  Answer all questions to submit
                </span>
              )}
            </div>
          </Card>

          {/* Question navigator dots */}
          <div className="flex flex-wrap gap-2">
            {questions.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentQuestion(i)}
                className={`h-9 w-9 rounded-lg text-xs font-semibold border transition
                  ${i === currentQuestion
                    ? "border-primary bg-primary text-primary-foreground"
                    : selectedAnswers[i]
                    ? "border-green-500/40 bg-green-500/10 text-green-600"
                    : "border-border bg-card/60 text-muted-foreground"
                  }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          VIEW 4: RESULTS
      ═══════════════════════════════════════════════════════════════ */}
      {view === "results" && (
        <div className="space-y-6">

          {/* Score summary */}
          <Card className="glass p-8 text-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 grid place-items-center mx-auto mb-4">
              <Trophy className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">{selectedCategory} — {selectedTopic}</h2>
            <p className="text-muted-foreground mt-1">Test completed</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
              <StatBlock label="Score" value={`${score}/${questions.length}`} />
              <StatBlock label="Correct" value={String(score)} color="text-green-500" />
              <StatBlock label="Wrong" value={String(wrongCount)} color="text-red-500" />
              <StatBlock label="Accuracy" value={`${accuracy}%`} color="text-primary" />
            </div>

            <div className="mt-8 flex flex-wrap gap-3 justify-center">
              <Button onClick={handleRetakeTest} className="gradient-bg text-primary-foreground">
                <RotateCcw className="h-4 w-4 mr-2" /> Practice Another Topic
              </Button>
            </div>
          </Card>

          {/* Answer review */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Answer Review</h3>
            <div className="space-y-4">
              {questions.map((q, i) => {
                const userAnswer = selectedAnswers[i];
                const isCorrect = userAnswer === q.correct_answer;

                return (
                  <Card key={i} className="glass p-6">
                    <div className="flex items-start gap-3">
                      <div
                        className={`h-8 w-8 rounded-full grid place-items-center shrink-0
                          ${isCorrect ? "bg-green-500/15 text-green-500" : "bg-red-500/15 text-red-500"}`}
                      >
                        {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{i + 1}. {q.question}</p>

                        <div className="mt-3 space-y-1.5 text-sm">
                          <p>
                            <span className="text-muted-foreground">Your answer: </span>
                            <span className={isCorrect ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                              {userAnswer || "Not answered"}
                            </span>
                          </p>
                          {!isCorrect && (
                            <p>
                              <span className="text-muted-foreground">Correct answer: </span>
                              <span className="text-green-600 font-medium">{q.correct_answer}</span>
                            </p>
                          )}
                        </div>

                        <div className="mt-3 p-3 rounded-lg bg-card/60 border border-border text-sm text-muted-foreground">
                          <span className="font-medium text-foreground">Explanation: </span>
                          {q.explanation}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// ── Small stat display component ────────────────────────────────────────
function StatBlock({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div className={`text-3xl font-bold ${color ?? ""}`}>{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
} 