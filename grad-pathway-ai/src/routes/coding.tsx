import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  LANGUAGE_CONFIG,
  DEFAULT_CODE,
  compileCode,
  type CompileResult,
} from "@/services/compiler";

export const Route = createFileRoute("/coding")({
  component: CodingPractice,
});

function CodingPractice() {
  const [language, setLanguage] = useState("python");
  const [code, setCode]         = useState(DEFAULT_CODE["python"]);
  const [stdin, setStdin]       = useState("");
  const [result, setResult]     = useState<CompileResult | null>(null);
  const [loading, setLoading]   = useState(false);

  const currentLang = LANGUAGE_CONFIG.find(l => l.id === language)!;

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    setCode(DEFAULT_CODE[lang] || "");
    setResult(null);
  };

  const handleRun = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await compileCode(code, language, stdin);
      setResult(res);
    } catch (err) {
      setResult({
        output: "",
        error: "Failed to connect to compiler.",
        status: "Error",
        time: "N/A",
        memory: "N/A",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#0d0f1a] flex flex-col">

      {/* Top Bar */}
      <div className="
        flex items-center justify-between
        px-6 py-3
        border-b border-[#1e2130]
      ">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{currentLang.icon}</span>
          <h1 className="text-white font-bold text-lg">
            Interactive Coding
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="
              bg-[#13151f]
              border border-[#1e2130]
              text-gray-300 text-sm
              px-3 py-2 rounded-lg
              outline-none
              focus:border-indigo-500
            "
          >
            {LANGUAGE_CONFIG.map(lang => (
              <option key={lang.id} value={lang.id}>
                {lang.icon} {lang.name}
              </option>
            ))}
          </select>

          <button
            onClick={handleRun}
            disabled={loading}
            className="
              flex items-center gap-2
              bg-indigo-600 hover:bg-indigo-700
              disabled:opacity-50
              text-white font-medium
              px-6 py-2 rounded-lg
              transition-all
            "
          >
            {loading ? "⏳ Running..." : "▶ Run"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">

        {/* Language Icon Sidebar */}
        <div className="
          w-14 bg-[#0a0c14]
          border-r border-[#1e2130]
          flex flex-col items-center
          py-4 gap-2
        ">
          {LANGUAGE_CONFIG.map(lang => (
            <button
              key={lang.id}
              onClick={() => handleLanguageChange(lang.id)}
              title={lang.name}
              className={`
                w-10 h-10 rounded-xl
                flex items-center justify-center
                text-base transition-all
                ${language === lang.id
                  ? "bg-indigo-600 ring-2 ring-indigo-400"
                  : "bg-[#1a1d2e] hover:bg-[#252840]"
                }
              `}
            >
              {lang.icon}
            </button>
          ))}
        </div>

        {/* Editor Side */}
        <div className="flex-1 flex flex-col min-w-0">

          {/* File Tab */}
          <div className="
            flex items-center gap-2
            px-4 py-2
            bg-[#0a0c14]
            border-b border-[#1e2130]
          ">
            <span className="
              text-sm text-indigo-400
              bg-[#1e2240]
              px-3 py-1 rounded-md
            ">
              {currentLang.file}
            </span>
          </div>

          {/* Code Editor */}
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="
              flex-1 p-4
              bg-[#0d0f1a]
              text-green-400
              font-mono text-sm
              resize-none outline-none
              leading-6
            "
            spellCheck={false}
            placeholder="Write your code here..."
          />

          {/* STDIN */}
          <div className="
            border-t border-[#1e2130]
            bg-[#0a0c14] p-3
          ">
            <p className="text-xs text-gray-500 mb-1">
              STDIN: Provide custom input before running
            </p>
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={2}
              className="
                w-full bg-[#13151f]
                border border-[#1e2130]
                rounded-lg p-2
                text-gray-300 text-sm
                font-mono resize-none outline-none
                focus:border-indigo-500
                transition-colors
              "
              placeholder="Enter input here..."
            />
          </div>
        </div>

        {/* Output Side */}
        <div className="
          w-96 flex flex-col
          border-l border-[#1e2130]
        ">

          {/* Output Header */}
          <div className="
            flex items-center justify-between
            px-4 py-3
            border-b border-[#1e2130]
            bg-[#0a0c14]
          ">
            <span className="text-white font-medium text-sm">
              OUTPUT
            </span>

            <div className="flex items-center gap-3">
              {result && (
                <>
                  <span className="text-xs text-gray-500">
                    ⏱ {result.time}
                  </span>
                  <span className="text-xs text-gray-500">
                    💾 {result.memory}
                  </span>
                  <span className={`
                    text-xs px-2 py-1 rounded-full font-medium
                    ${result.status === "Accepted"
                      ? "bg-green-500/20 text-green-400"
                      : "bg-red-500/20 text-red-400"
                    }
                  `}>
                    {result.status}
                  </span>
                  <button
                    onClick={() => setResult(null)}
                    className="text-xs text-gray-500 hover:text-gray-300"
                  >
                    Clear
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Output Content */}
          <div className="flex-1 p-4 overflow-auto font-mono text-sm">
            {loading ? (
              <div className="flex items-center gap-2 text-yellow-400">
                <span className="animate-spin text-lg">⏳</span>
                <span>Compiling and running...</span>
              </div>
            ) : result?.error ? (
              <div>
                <p className="text-red-400 text-xs mb-2 uppercase">
                  Error
                </p>
                <pre className="text-red-400 whitespace-pre-wrap">
                  {result.error}
                </pre>
              </div>
            ) : result?.output ? (
              <div>
                <p className="text-green-400 text-xs mb-2 uppercase">
                  Output
                </p>
                <pre className="text-green-400 whitespace-pre-wrap">
                  {result.output}
                </pre>
              </div>
            ) : (
              <p className="text-gray-600 italic">
                Run your code to interact with the terminal.
              </p>
            )}
          </div>

          {/* Bottom Info */}
          <div className="
            flex items-center justify-between
            px-4 py-2
            border-t border-[#1e2130]
            bg-[#0a0c14]
            text-xs text-gray-500
          ">
            <span>● Ready</span>
            <span>Piston API</span>
            <span>{currentLang.name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}