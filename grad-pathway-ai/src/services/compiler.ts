const CLIENT_ID     = import.meta.env.VITE_JDOODLE_CLIENT_ID
const CLIENT_SECRET = import.meta.env.VITE_JDOODLE_SECRET

export const LANGUAGE_CONFIG = [
  { id: "python",     name: "Python 3",   icon: "🐍", file: "main.py",   jdoodle: "python3",     version: "3" },
  { id: "java",       name: "Java",       icon: "☕", file: "Main.java", jdoodle: "java",        version: "4" },
  { id: "c",          name: "C",          icon: "⚙️", file: "main.c",    jdoodle: "c",           version: "5" },
  { id: "cpp",        name: "C++",        icon: "⚡", file: "main.cpp",  jdoodle: "cpp17",       version: "1" },
  { id: "kotlin",     name: "Kotlin",     icon: "🎯", file: "main.kt",   jdoodle: "kotlin",      version: "3" },
  { id: "javascript", name: "JavaScript", icon: "🟨", file: "main.js",   jdoodle: "nodejs",      version: "4" },
  { id: "rust",       name: "Rust",       icon: "🦀", file: "main.rs",   jdoodle: "rust",        version: "4" },
  { id: "go",         name: "Go",         icon: "🐹", file: "main.go",   jdoodle: "go",          version: "4" },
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
    const response = await fetch(
      "/api/jdoodle/v1/execute",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          clientId:       CLIENT_ID,
          clientSecret:   CLIENT_SECRET,
          script:         code,
          language:       langConfig.jdoodle,
          versionIndex:   langConfig.version,
          stdin:          stdin,
        })
      }
    )

    const text = await response.text()
    console.log("JDoodle raw response:", text)

    let data: any = {}
    try {
      data = JSON.parse(text)
    } catch {
      return {
        output: "",
        error:  "Invalid response from compiler.",
        status: "Error",
        time:   "N/A",
        memory: "N/A",
      }
    }

    console.log("JDoodle response:", data)

    // JDoodle returns output in "output" field
    const output = data.output || ""
    const error  = data.error  || ""

    // Check if output contains error
    const isError = data.statusCode !== 200 ||
                 output.includes("error:") ||
                 output.includes("Error:")

    return {
      output: isError ? ""     : output,
      error:  isError ? output : error,
      status: isError ? "Error" : "Accepted",
      time:   data.cpuTime    ? `${data.cpuTime}s`    : "N/A",
      memory: data.memory     ? `${data.memory} KB`   : "N/A",
    }

  } catch (err) {
    console.error("Compiler error:", err)
    return {
      output: "",
      error:  "Failed to connect to compiler.",
      status: "Error",
      time:   "N/A",
      memory: "N/A",
    }
  }
}