// Uses your own FastAPI backend — no external API key needed
const API_BASE = "http://127.0.0.1:8000"

export const LANGUAGE_CONFIG = [
  { id: "python",     name: "Python 3",   icon: "🐍", file: "main.py",   lang: "python3",    version: "3" },
  { id: "java",       name: "Java",       icon: "☕", file: "Main.java", lang: "java",       version: "4" },
  { id: "c",          name: "C",          icon: "⚙️", file: "main.c",    lang: "c",          version: "5" },
  { id: "cpp",        name: "C++",        icon: "⚡", file: "main.cpp",  lang: "cpp17",      version: "1" },
  { id: "kotlin",     name: "Kotlin",     icon: "🎯", file: "main.kt",   lang: "kotlin",     version: "3" },
  { id: "javascript", name: "JavaScript", icon: "🟨", file: "main.js",   lang: "nodejs",     version: "4" },
  { id: "rust",       name: "Rust",       icon: "🦀", file: "main.rs",   lang: "rust",       version: "4" },
  { id: "go",         name: "Go",         icon: "🐹", file: "main.go",   lang: "go",         version: "4" },
]

export const DEFAULT_CODE: Record<string, string> = {
  python: `print("Hello, World!")`,

  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`,

  c: `#include <stdio.h>
int main() {
    printf("Hello, World!\\n");
    return 0;
}`,

  cpp: `#include <iostream>
using namespace std;
int main() {
    cout << "Hello, World!" << endl;
    return 0;
}`,

  kotlin: `fun main() {
    println("Hello, World!")
}`,

  javascript: `console.log("Hello, World!")`,

  rust: `fn main() {
    println!("Hello, World!");
}`,

  go: `package main
import "fmt"
func main() {
    fmt.Println("Hello, World!")
}`,
}

export interface CompileResult {
  output: string
  error:  string
  status: string
  time:   string
  memory: string
}

export async function compileCode(
  code: string,
  language: string,
  stdin: string = ""
): Promise<CompileResult> {

  const langConfig = LANGUAGE_CONFIG.find(l => l.id === language)
  if (!langConfig) throw new Error("Language not supported")

  try {
    const response = await fetch(`${API_BASE}/compile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code:     code,
        language: langConfig.lang,
        version:  langConfig.version,
        stdin:    stdin,
      })
    })

    const data = await response.json()
    console.log("Compiler response:", data)

    return {
      output: data.output  || "",
      error:  data.error   || "",
      status: data.status  || "Error",
      time:   data.time    || "N/A",
      memory: data.memory  || "N/A",
    }

  } catch (err) {
    console.error("Compiler error:", err)
    return {
      output: "",
      error:  "Failed to connect to backend. Make sure FastAPI is running.",
      status: "Error",
      time:   "N/A",
      memory: "N/A",
    }
  }
}