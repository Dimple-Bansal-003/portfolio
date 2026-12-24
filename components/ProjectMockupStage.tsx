"use client";

import { useState } from "react";
import type { ProjectItem } from "@/lib/types";

interface ProjectMockupStageProps {
  project: ProjectItem;
}

export function ProjectMockupStage({ project }: ProjectMockupStageProps) {
  const [agentTool, setAgentTool] = useState<
    "readability" | "complexity" | "security"
  >("readability");
  const [parserFormat, setParserFormat] = useState<"PDF" | "DOCX" | "TXT">(
    "PDF"
  );
  const [dietGoal, setDietGoal] = useState<"Balanced" | "Low GI">("Balanced");

  return (
    <div className="overflow-hidden rounded-2xl border border-[#F5B700]/28 bg-[#091224] text-[#F8FAFC] shadow-xl">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#06080D] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F5B700]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        </div>
        <span className="font-mono text-[11px] text-[#94A3B8] truncate">
          {project.name} — Interactive Preview
        </span>
      </div>

      <div className="p-4 sm:p-5 h-64 sm:h-72 flex flex-col justify-between gap-3 overflow-y-auto">
        {project.visualType === "plannr" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[#F5B700]">
                DETERMINISTIC ENGINE · ZERO AI
              </span>
              <span className="text-[#FCA5A5]">50m Focus Blocks</span>
            </div>

            <div className="space-y-2">
              <div className="rounded-xl border border-[#F5B700]/30 bg-[#0F1B33] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">
                    DBMS Exam Revision
                  </span>
                  <span className="rounded-full bg-[#F5B700]/16 px-2 py-0.5 font-mono text-[10px] text-[#F5B700]">
                    50m focus
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                  Priority = Urgency × Importance · Explainable reason
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0C162B] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">
                    Distributed Systems Assignment
                  </span>
                  <span className="rounded-full bg-[#DC2626]/16 px-2 py-0.5 font-mono text-[10px] text-[#FCA5A5]">
                    Local Storage
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                  Zero permissions · At-Risk overcommit detection
                </p>
              </div>
            </div>
          </div>
        )}

        {project.visualType === "agents" && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(["readability", "complexity", "security"] as const).map(
                (tool) => (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => setAgentTool(tool)}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                      agentTool === tool
                        ? "bg-[#F5B700] text-[#06080D] font-semibold"
                        : "border border-white/12 text-[#CBD5E1] hover:border-[#F5B700]/55"
                    }`}
                  >
                    {tool === "readability"
                      ? "score_readability()"
                      : tool === "complexity"
                      ? "complexity()"
                      : "security_audit()"}
                  </button>
                )
              )}
            </div>

            <div className="rounded-xl border border-white/10 bg-[#06080D] p-4 font-mono text-xs space-y-2">
              <p className="text-[#F5B700]">
                # LangGraph State -&gt; Gemini API Tool Node
              </p>
              {agentTool === "readability" && (
                <p className="text-[#E2E8F0]">
                  Invokes <strong>score_readability</strong> with persistent
                  agent memory across iterative review cycles.
                </p>
              )}
              {agentTool === "complexity" && (
                <p className="text-[#E2E8F0]">
                  Invokes <strong>complexity_analysis</strong> to inspect nested
                  branching and module structure.
                </p>
              )}
              {agentTool === "security" && (
                <p className="text-[#E2E8F0]">
                  Invokes <strong>security_auditing</strong> to inspect unsafe
                  patterns before generating review findings.
                </p>
              )}
            </div>
          </div>
        )}

        {project.visualType === "parser" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {(["PDF", "DOCX", "TXT"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setParserFormat(fmt)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] cursor-pointer ${
                    parserFormat === fmt
                      ? "bg-[#F5B700] text-[#06080D] font-semibold"
                      : "border border-white/12 text-[#CBD5E1]"
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#060913] p-3 font-mono text-[11px] text-[#E2E8F0]">
{`{
  "input_format": "${parserFormat}",
  "chain": "LangChain + Google Gemini AI",
  "output": ["education", "experience", "skills", "projects"]
}`}
            </pre>
          </div>
        )}

        {project.visualType === "diet" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {(["Balanced", "Low GI"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDietGoal(mode)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] cursor-pointer ${
                    dietGoal === mode
                      ? "bg-[#F5B700] text-[#06080D] font-semibold"
                      : "border border-white/12 text-[#CBD5E1]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-white/10 bg-[#060913] p-4 space-y-1.5 text-xs">
              <p className="font-mono text-[#F5C469]">
                Google Gemini Reasoning -&gt; {dietGoal} Meal Plan
              </p>
              <p className="text-[#CBD5E1]">
                Synthesizes age, goals, dietary preferences, and medical
                conditions into daily meals and calorie breakdowns.
              </p>
            </div>
          </div>
        )}

        {project.visualType === "expense" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[#F5B700]">PANDAS + SCIKIT-LEARN</span>
              <span className="text-[#FCA5A5]">Streamlit</span>
            </div>

            <svg
              viewBox="0 0 360 110"
              className="w-full h-28 rounded-xl border border-white/10 bg-[#06080D] p-2"
              aria-label="Spending curve and regression forecast preview"
            >
              <line
                x1="20"
                y1="90"
                x2="340"
                y2="90"
                stroke="rgba(255,255,255,0.12)"
              />
              {[42, 62, 50, 74, 65].map((h, idx) => (
                <rect
                  key={idx}
                  x={28 + idx * 45}
                  y={90 - h}
                  width="22"
                  height={h}
                  rx="3"
                  fill="#DC2626"
                  fillOpacity="0.82"
                />
              ))}
              {[76, 82].map((h, idx) => (
                <rect
                  key={idx}
                  x={253 + idx * 45}
                  y={90 - h}
                  width="22"
                  height={h}
                  rx="3"
                  fill="#F5B700"
                />
              ))}
              <path
                d="M39 48 L84 28 L129 40 L174 16 L219 25 L264 14 L309 8"
                stroke="#F8FAFC"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                fill="none"
              />
            </svg>
          </div>
        )}

        <p className="font-mono text-[11px] text-[#64748B]">
          Preview aligned with public repository capabilities.
        </p>
      </div>
    </div>
  );
}
