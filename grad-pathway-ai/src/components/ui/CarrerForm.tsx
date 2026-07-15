import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function CareerForm() {

  const [role, setRole] = useState("");
  const [skills, setSkills] = useState("");
  const [level, setLevel] = useState("");

  const handleSubmit = () => {
    console.log({
      role,
      skills,
      level
    });
  };

  return (
    <Card className="p-6 mt-6">

      <h2 className="text-2xl font-bold mb-4">
        Build Your Career Profile
      </h2>

      <div className="space-y-4">

        <input
          className="w-full border p-3 rounded"
          placeholder="Target Role"
          value={role}
          onChange={(e) =>
            setRole(e.target.value)
          }
        />

        <input
          className="w-full border p-3 rounded"
          placeholder="Current Skills"
          value={skills}
          onChange={(e) =>
            setSkills(e.target.value)
          }
        />

        <input
          className="w-full border p-3 rounded"
          placeholder="Level"
          value={level}
          onChange={(e) =>
            setLevel(e.target.value)
          }
        />

        <Button
          onClick={handleSubmit}
        >
          Generate Roadmap
        </Button>

      </div>

    </Card>
  );
}