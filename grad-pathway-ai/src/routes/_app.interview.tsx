import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Mic, MicOff, Play, RotateCcw, ChevronRight,
  Brain, Loader2, AlertCircle, MessageSquare
} from "lucide-react";

export const Route = createFileRoute("/_app/interview")({
  head: () => ({ meta: [{ title: "Mock Interview — CareerPilot AI" }] }),
  component: Interview,
});

// ── Types ──────────────────────────────────────────────────────────────
interface InterviewData {
  role: string;
  hr: string[];
  technical: string[];
  domain: string[];
  dsa: string[];
}

type RoundKey = "hr" | "technical" | "domain" | "dsa";

/// ── Round display names ────────────────────────────────────────────────
const ROUND_LABELS: Record<RoundKey, string> = {
  hr: "HR Round",
  technical: "Technical",
  domain: "Domain",
  dsa: "DSA",
};

function Interview() {
  const [active, setActive] = useState<RoundKey>("hr");
  const [showFeedback, setShowFeedback] = useState(false);
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);

  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [answerListening, setAnswerListening] = useState(false);

  const [voiceText, setVoiceText] = useState("");
  const [answer, setAnswer] = useState("");
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [error, setError] = useState<string | null>(null);

  const [offTopic, setOffTopic] = useState(false);

  const [detectedRole, setDetectedRole] = useState("");

  const recognitionRef = useRef<any>(null);

  // ─────────────────────────────────────────────────────────────
  // Generate Interview
  // ─────────────────────────────────────────────────────────────

  const generateInterview = async (transcript: string) => {

    setError(null);
    setOffTopic(false);
    setLoading(true);

    try {

      const response = await fetch(
        "http://127.0.0.1:8000/voice-interview",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            voice_prompt: transcript,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Server Error ${response.status}`);
      }

      const data = await response.json();

      console.log("Interview Data:", data);

      // If Gemini asks user to specify role

      if (data.error) {
        setOffTopic(true);
        setError(data.error);
        return;
      }

      setInterviewData(data);

      setCurrentQuestion(0);

      setActive("hr");

      setShowFeedback(false);

    } catch (err: any) {

      console.error(err);

      setError(

        err.message.includes("Failed to fetch")

          ? "Cannot connect to backend. Make sure FastAPI is running."

          : err.message

      );

    } finally {

      setLoading(false);

    }
  };

  // ─────────────────────────────────────────────────────────────
  // Speech Recognition
  // ─────────────────────────────────────────────────────────────

  const startListening = () => {

    const SpeechRecognition =
      (window as any).webkitSpeechRecognition ||
      (window as any).SpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech Recognition is not supported in this browser."
      );
      return;
    }

    const recognition = new SpeechRecognition();

    recognitionRef.current = recognition;

    recognition.lang = "en-US";

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = async (event: any) => {

      const transcript =
        event.results[0][0].transcript;

      console.log("Voice:", transcript);

      setVoiceText(transcript);

      setListening(false);

      await generateInterview(transcript);

    };

    recognition.onerror = (event: any) => {

      console.error(event.error);

      setListening(false);

      setError(`Mic Error : ${event.error}`);

    };

    recognition.onend = () => {

      setListening(false);

    };

    recognition.start();

  };

  // ─────────────────────────────────────────────────────────────
  // Stop Listening
  // ─────────────────────────────────────────────────────────────

  const stopListening = () => {

    recognitionRef.current?.stop();

    setListening(false);

  };

  const startAnswerRecording = () => {
    const SpeechRecognition =
      (window as any).webkitSpeechRecognition ||
      (window as any).SpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Speech Recognition is not supported in this browser."
      );
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setAnswerListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      console.log("Answer Voice:", transcript);
      setVoiceText(transcript);
      setAnswer(transcript);
      setAnswerListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error(event.error);
      setAnswerListening(false);
      setError(`Mic Error : ${event.error}`);
    };

    recognition.onend = () => {
      setAnswerListening(false);
    };

    recognition.start();
  };

  const stopAnswerRecording = () => {
    recognitionRef.current?.stop();
    setAnswerListening(false);
  };

  const submitAnswer = async () => {
    if (!answer) return;
    setSubmittingAnswer(true);
    setError(null);

    try {
      // Placeholder for answer submission logic.
      await new Promise((resolve) => setTimeout(resolve, 500));
      setShowFeedback(true);
    } catch (err: any) {
      console.error(err);
      setError(
        err?.message || "Unable to submit answer. Please try again."
      );
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const questions: string[] = interviewData?.[active] ?? [];

  // ══════════════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6 max-w-5xl pb-24">

      {/* ── Header ──────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-3xl font-bold">Mock Interview Studio</h1>
        <p className="text-muted-foreground mt-1">
          Click the mic button and say which role you want to practice for.
        </p>
      </div>

      {/* ── Error Banner ─────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-red-300 bg-red-50 text-red-700 text-sm dark:bg-red-900/20 dark:border-red-800 dark:text-red-400">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">Something went wrong</p>
            <p className="mt-0.5">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="ml-auto text-lg leading-none">×</button>
        </div>
      )}

      {/* ── Off-topic response ───────────────────────────────────────── */}
      {offTopic && (
        <Card className="glass p-6 border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20">
          <div className="flex items-start gap-3">
            <MessageSquare className="h-5 w-5 text-yellow-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-yellow-800 dark:text-yellow-400">
                I can only help with mock interviews!
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-1">
                Please ask something like:<br />
                <span className="font-medium">"Give me a Backend Developer interview"</span><br />
                <span className="font-medium">"I want to practice for AI Engineer role"</span>
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-3 border-yellow-400 text-yellow-700"
                onClick={() => setOffTopic(false)}
              >
                Got it, try again
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* ── Listening / Loading state ────────────────────────────────── */}
      {(listening || loading) && (
        <Card className="glass p-6 text-center">
          {listening ? (
            <div className="space-y-3">
              <div className="h-16 w-16 rounded-full bg-red-500/20 border-2 border-red-500 grid place-items-center mx-auto animate-pulse">
                <Mic className="h-7 w-7 text-red-500" />
              </div>
              <p className="font-semibold text-lg">Listening...</p>
              <p className="text-sm text-muted-foreground">
                Say something like: <span className="text-primary font-medium">"Give me a Backend Developer interview"</span>
              </p>
              <Button variant="outline" size="sm" onClick={stopListening}>
                <MicOff className="h-4 w-4 mr-2" /> Stop
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
              <p className="font-semibold">Generating your interview questions...</p>
              {interviewData?.role && (

    <Badge variant="outline">

        {interviewData.role}

    </Badge>

)}
              {voiceText && (
                <p className="text-xs text-muted-foreground italic">"{voiceText}"</p>
              )}
            </div>
          )}
        </Card>
      )}

      {/* ── Empty state — before interview generated ─────────────────── */}
      {!interviewData && !loading && !listening && !offTopic && (
        <Card className="glass p-12 text-center">
          <div className="h-20 w-20 rounded-full bg-primary/10 grid place-items-center mx-auto mb-6">
            <Brain className="h-10 w-10 text-primary" />
          </div>
          <h3 className="font-semibold text-xl">Ready to practice?</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto">
            Click the <span className="text-primary font-medium">mic button</span> at the bottom right and tell me which role you want to interview for.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            {["Backend Developer", "AI Engineer", "Data Scientist", "Full Stack Developer"].map(role => (
              <Badge
                key={role}
                variant="outline"
                className="cursor-pointer hover:bg-primary/10 transition"
                onClick={async () => {
                  setVoiceText(`Give me a ${role} interview`);
                  await generateInterview(`Give me a ${role} interview`);
                }}
              >
                {role}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Or click any role above to start without mic
          </p>
        </Card>
      )}

      {/* ── Interview Tabs ───────────────────────────────────────────── */}
      {interviewData && !loading && (
        <>
          {/* Role badge */}
          {detectedRole && (
            <div className="flex items-center gap-2">
              <Badge className="bg-primary/15 text-primary border-primary/30 text-sm px-3 py-1">
                🎯 {detectedRole} Interview
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setInterviewData(null);
                  setVoiceText("");
                  setDetectedRole("");
                }}
              >
                <RotateCcw className="h-3 w-3 mr-1" /> Start Over
              </Button>
            </div>
          )}

            <Tabs value={active} onValueChange={(v) => {
            setActive(v as RoundKey);
            setShowFeedback(false);
            setCurrentQuestion(0);
          }}>
            <TabsList className="grid grid-cols-4 w-full md:w-auto">
              {(Object.keys(ROUND_LABELS) as RoundKey[]).map((round) => (
                <TabsTrigger key={round} value={round}>
                  {ROUND_LABELS[round]}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={active} className="mt-6 space-y-4">

              {/* Current Question Card */}
              <Card className="glass p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <Badge variant="outline">
                    Question {currentQuestion + 1} of {questions.length}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {ROUND_LABELS[active]}
                  </Badge>
                </div>

                <h3 className="text-xl md:text-2xl font-semibold leading-relaxed">
                  {questions[currentQuestion] || "No question available"}
                </h3>

                <div className="mt-8 flex flex-wrap gap-3">
                  {answer && (
<Card className="mt-6 p-4 bg-card/60">
<h4 className="font-semibold mb-2">
Your Answer
</h4>

<p className="text-sm whitespace-pre-wrap">
{answer}
</p>
</Card>
)}
                  <Button
    className="gradient-bg text-primary-foreground"
    onClick={
        answerListening
            ? stopAnswerRecording
            : startAnswerRecording
    }
>
    {answerListening ? (
        <>
            <MicOff className="h-4 w-4 mr-1" />
            Stop Recording
        </>
    ) : (
        <>
            <Mic className="h-4 w-4 mr-1" />
            Start Answering
        </>
    )}
</Button>
                  <Button
variant="outline"
disabled={!answer || submittingAnswer}
onClick={submitAnswer}
>
                    <Play className="h-4 w-4 mr-1" /> Submit Answer
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setCurrentQuestion(prev => Math.min(prev + 1, questions.length - 1))}
                    disabled={currentQuestion >= questions.length - 1}
                  >
                    Next <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setCurrentQuestion(prev => Math.max(prev - 1, 0))}
                    disabled={currentQuestion === 0}
                  >
                    <RotateCcw className="h-4 w-4 mr-1" /> Prev
                  </Button>
                </div>
              </Card>

              {/* Feedback */}
              {showFeedback && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="glass p-6">
                    <h4 className="font-semibold mb-4">AI Feedback</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Strong opening — clearly framed your background</li>
                      <li>• Good use of the STAR pattern in the example</li>
                      <li>• Try to quantify the impact (e.g., "+30% faster")</li>
                      <li>• Avoid filler words — about 7 detected ("um", "like")</li>
                    </ul>
                  </Card>
                  <Card className="glass p-6 space-y-4">
                    <h4 className="font-semibold">Scores</h4>
                    <ScoreLine label="Communication"   value={84} />
                    <ScoreLine label="Technical depth" value={72} />
                    <ScoreLine label="Confidence"      value={78} />
                    <ScoreLine label="Structure"       value={88} />
                  </Card>
                </div>
              )}

              {/* Question Bank */}
              <Card className="glass p-6">
                <h4 className="font-semibold mb-3">All Questions — {ROUND_LABELS[active]}</h4>
                <div className="space-y-2">
                  {questions.map((q: string, i: number) => (
                    
                    <div
                      key={i}
                      onClick={() => setCurrentQuestion(i)}
                      className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition
                        ${i === currentQuestion
                          ? "bg-primary/10 border-primary/30"
                          : "bg-card/60 border-border hover:bg-card/80"
                        }`}
                    >
                      <span className="text-xs font-semibold text-muted-foreground w-6">
                        {i + 1}.
                      </span>
                      <span className="text-sm flex-1 min-w-0">{q}</span>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {i === currentQuestion ? "Active" : "Pending"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>

            </TabsContent>
          </Tabs>
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════
          FLOATING MIC BUTTON — bottom right corner
      ══════════════════════════════════════════════════════════════ */}
      <button
        onClick={listening ? stopListening : startListening}
        disabled={loading}
        className={`
          fixed bottom-8 right-8 z-50
          h-16 w-16 rounded-full shadow-2xl
          flex items-center justify-center
          transition-all duration-200
          ${listening
            ? "bg-red-500 hover:bg-red-600 animate-pulse scale-110"
            : loading
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-primary hover:bg-primary/90 hover:scale-110"
          }
        `}
        title={listening ? "Stop listening" : "Click to speak your role"}
      >
        {loading ? (
          <Loader2 className="h-7 w-7 text-white animate-spin" />
        ) : listening ? (
          <MicOff className="h-7 w-7 text-white" />
        ) : (
          <Mic className="h-7 w-7 text-white" />
        )}
      </button>

      {/* Tooltip near mic button */}
      {!interviewData && !listening && !loading && (
        <div className="fixed bottom-28 right-6 z-50 bg-popover border border-border rounded-lg px-3 py-2 text-xs text-muted-foreground shadow-lg max-w-[180px] text-center">
          🎤 Click mic & say your role
        </div>
      )}
    </div>
  );
}
// ── Score Line Component ───────────────────────────────────────────────
function ScoreLine({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span>{label}</span>
        <span className="text-muted-foreground">{value}/100</span>
      </div>
      <Progress value={value} className="h-2" />
    </div>
  );
}