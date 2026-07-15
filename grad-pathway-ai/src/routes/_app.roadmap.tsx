import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/_app/roadmap")({
  head: () => ({
    meta: [
      {
        title: "Learning Roadmap — CareerPilot AI",
      },
    ],
  }),
  component: Roadmap,
});

interface RoadmapMonth {
  
  month: number;

  topics: string[];

  project: string;

  hours_per_week: number;

  milestone: string;
}


function Roadmap() {
  const [roadmap, setRoadmap] =
    useState<RoadmapMonth[]>([]);

  const [loading, setLoading] =
    useState(false);

  const generateRoadmap = async () => {
    setLoading(true);

    try {
      const skillGap = JSON.parse(
        localStorage.getItem(
          "skillGapResult"
        ) || "{}"
      );

      const resumeAnalysis =
        JSON.parse(
          localStorage.getItem(
            "resumeAnalysis"
          ) || "{}"
        );

      console.log(
        "Skill Gap Data:",
        skillGap
      );

      console.log(
        "Resume Analysis:",
        resumeAnalysis
      );

      const response = await fetch(
        "http://127.0.0.1:8000/roadmap",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            role: skillGap.role,

            current_skills:
              skillGap.current_skills,

            missing_skills:
              skillGap.missing_skills,

            ats_score:
              resumeAnalysis.ats_score,

            strength_score:
              resumeAnalysis.strength_score,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Roadmap API Failed"
        );
      }

      const data =
        await response.json();

      console.log(
        "Roadmap Response:",
        data
      );

     setRoadmap(data.roadmap || data);

    } catch (error) {
      console.error(
        "Roadmap Error:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateRoadmap();
  }, []);

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">
            Learning Roadmap
          </h1>

          <p className="text-muted-foreground">
            Personalized AI Generated Roadmap
          </p>
        </div>

        <Button
          onClick={generateRoadmap}
          disabled={loading}
        >
          <Sparkles className="h-4 w-4 mr-2" />

          {loading
            ? "Generating..."
            : "Regenerate"}
        </Button>
      </div>

      {/* LOADING */}

      {loading && (
        <Card className="p-8 text-center">
          <h3 className="text-lg font-semibold">
            Generating AI Roadmap...
          </h3>

          <p className="text-muted-foreground mt-2">
            Analyzing your resume,
            skills and target role
          </p>
        </Card>
      )}

      {/* EMPTY */}

      {!loading &&
        roadmap.length === 0 && (
          <Card className="p-8 text-center">
            <h3 className="font-semibold">
              No roadmap generated
            </h3>

            <p className="text-muted-foreground mt-2">
              Generate roadmap to
              see your learning plan
            </p>
          </Card>
        )}

      {/* ROADMAP */}

      {!loading &&
        roadmap.length > 0 && (
          <div className="relative pl-8 md:pl-12">

            <div
              className="absolute left-3 md:left-5 top-2 bottom-2 w-px"
              style={{
                background:
                  "linear-gradient(to bottom, var(--primary), transparent)",
              }}
            />

            <div className="space-y-6">

              {roadmap.map(
                (month, index) => (
                  <div
                    key={month.month}
                    className="relative"
                  >

                    <div
                      className="absolute -left-8 md:-left-12 top-5 h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{
                        background:
                          "oklch(0.72 0.18 285)",
                      }}
                    >
                      {index + 1}
                    </div>

                    <Card className="p-6">

                      <div className="flex justify-between items-center mb-4">

                        <h3 className="font-semibold text-lg">
                          {month.month}
                        </h3>

                        <Badge variant="outline">
                          ~30 hrs/week
                        </Badge>

                      </div>

                      <div className="flex flex-wrap gap-2">

                        {month.topics?.map(
                          (
                            topic
                          ) => (
                            <Badge
                              key={topic}
                              className="bg-primary/15 text-primary"
                            >
                              {topic}
                            </Badge>
                          )
                        )}

                      </div>

        <div className="mt-4 space-y-2">

  <p className="text-sm">
    <strong>Project:</strong>
    {" "}
    {month.project}
  </p>

  <p className="text-sm">
    <strong>Hours/Week:</strong>
    {" "}
    {month.hours_per_week}
  </p>

  <p className="text-sm">
    <strong>Milestone:</strong>
    {" "}
    {month.milestone}
  </p>

</div>

                    </Card>

                  </div>
                )
              )}

            </div>

          </div>
        )}

    </div>
  );
}