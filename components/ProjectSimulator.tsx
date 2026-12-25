"use client";

import { useState } from "react";
import type { ProjectItem } from "@/lib/types";

interface ProjectSimulatorProps {
  project: ProjectItem;
}

export function ProjectSimulator({ project }: ProjectSimulatorProps) {
  // Interactive states specific to real repository capabilities
  const [importance, setImportance] = useState(5);
  const [daysLeft, setDaysLeft] = useState(2);

  const [agentStep, setAgentStep] = useState<
    "readability" | "complexity" | "security"
  >("readability");
  const [parserFmt, setParserFmt] = useState<"PDF" | "DOCX" | "TXT">("PDF");
  const [dietProfile, setDietProfile] = useState<
    "Balanced" | "Low GI" | "High Protein"
  >("Balanced");

  const priorityScore = (importance * (1 / Math.max(daysLeft, 0.5))).toFixed(2);
  const focusBlocks = Math.max(1, Math.min(4, Math.ceil(importance / 2)));

  return (
    <div className="overflow-hidden rounded-xl border border-white/12 bg-[#0B0D12]">
      {/* Window Chrome */}
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#111319] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF2E36]/75" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>
        <span className="font-mono text-[11px] text-[#989DA8] truncate">
          {project.name} · Interactive System Workbench
        </span>
      </div>

      <div className="p-5 sm:p-6 min-h-[250px] flex flex-col justify-between gap-5">
        {project.visualType === "plannr" && !project.id.startsWith("gh-") && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <span className="text-[#FF2E36]">DETERMINISTIC PRIORITY ENGINE</span>
              <span className="text-[#989DA8]">Score = Importance / max(Days, 0.5)</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-[#111319] p-3 space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-[#989DA8]">Importance (1–5)</span>
                  <span className="text-[#F5F5F0] font-semibold">{importance}</span>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setImportance(n)}
                      className={`flex-1 rounded py-1 font-mono text-xs transition-colors cursor-pointer ${
                        importance === n
                          ? "bg-[#F4F3EE] text-[#08090C] font-semibold"
                          : "bg-white/[0.05] text-[#989DA8] hover:text-white"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#111319] p-3 space-y-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-[#989DA8]">Days Remaining</span>
                  <span className="text-[#F5F5F0] font-semibold">{daysLeft}d</span>
                </div>
                <div className="flex gap-1.5">
                  {[0.5, 1, 2, 4].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDaysLeft(d)}
                      className={`flex-1 rounded py-1 font-mono text-xs transition-colors cursor-pointer ${
                        daysLeft === d
                          ? "bg-[#FF2E36] text-white font-semibold"
                          : "bg-white/[0.05] text-[#989DA8] hover:text-white"
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#131620] p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] text-[#989DA8] uppercase">
                  Computed Schedule Output
                </p>
                <p className="text-sm font-medium text-[#F5F5F0] mt-0.5">
                  {focusBlocks} × 50-minute Deep Work Blocks
                </p>
              </div>
              <span className="rounded-md bg-white/[0.07] px-3 py-1 font-mono text-xs text-[#F5F5F0]">
                Priority {priorityScore}
              </span>
            </div>
          </div>
        )}

        {project.visualType === "agents" && !project.id.startsWith("gh-") && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(["readability", "complexity", "security"] as const).map(
                (tool) => (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => setAgentStep(tool)}
                    className={`rounded-md px-3 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                      agentStep === tool
                        ? "bg-[#F4F3EE] text-[#08090C] font-semibold"
                        : "border border-white/12 bg-[#111319] text-[#989DA8] hover:text-white"
                    }`}
                  >
                    {tool === "readability"
                      ? "01 · score_readability()"
                      : tool === "complexity"
                      ? "02 · complexity_check()"
                      : "03 · security_audit()"}
                  </button>
                )
              )}
            </div>

            <div className="rounded-lg border border-white/10 bg-[#111319] p-4 font-mono text-xs space-y-2.5">
              <p className="text-[#FF2E36]">
                LangGraph Node -&gt; Gemini API Tool Invocation
              </p>
              {agentStep === "readability" && (
                <p className="text-[#D4D6DC] leading-relaxed">
                  Executes <strong>score_readability</strong> tool and stores
                  naming, docstring, and structure observations inside shared
                  graph memory.
                </p>
              )}
              {agentStep === "complexity" && (
                <p className="text-[#D4D6DC] leading-relaxed">
                  Executes <strong>complexity_analysis</strong> to trace deeply
                  nested loops and conditional branches across multi-turn steps.
                </p>
              )}
              {agentStep === "security" && (
                <p className="text-[#D4D6DC] leading-relaxed">
                  Executes <strong>security_auditing</strong> to inspect unsafe
                  patterns and edge conditions before final synthesis.
                </p>
              )}
            </div>
          </div>
        )}

        {project.visualType === "parser" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {(["PDF", "DOCX", "TXT"] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setParserFmt(fmt)}
                  className={`rounded-md px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    parserFmt === fmt
                      ? "bg-[#F4F3EE] text-[#08090C] font-semibold"
                      : "border border-white/12 bg-[#111319] text-[#989DA8] hover:text-white"
                  }`}
                >
                  Input: {fmt}
                </button>
              ))}
            </div>

            <pre className="overflow-x-auto rounded-lg border border-white/10 bg-[#111319] p-4 font-mono text-[11px] text-[#D4D6DC] leading-relaxed">
{`{
  "source_format": "${parserFmt}",
  "pipeline": "LangChain + Google Gemini AI",
  "extracted_schema": ["education", "experience", "skills", "projects"],
  "status": "normalized_json_ready"
}`}
            </pre>
          </div>
        )}

        {project.visualType === "diet" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(["Balanced", "Low GI", "High Protein"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDietProfile(mode)}
                  className={`rounded-md px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                    dietProfile === mode
                      ? "bg-[#F4F3EE] text-[#08090C] font-semibold"
                      : "border border-white/12 bg-[#111319] text-[#989DA8] hover:text-white"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-white/10 bg-[#111319] p-4 space-y-2 text-xs">
              <p className="font-mono text-[#FF2E36]">
                Google Gemini Reasoning · {dietProfile} Plan
              </p>
              <p className="text-[#D4D6DC] leading-relaxed">
                Evaluates age, personal goals, food preferences, and medical
                conditions to assemble structured daily meals and per-meal
                calorie estimates.
              </p>
            </div>
          </div>
        )}

        {(project.visualType === "expense" || project.id.startsWith("gh-")) && (
          <div className="space-y-3">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[#FF2E36]">
                {project.id.startsWith("gh-")
                  ? "AUTO-DISCOVERED REPOSITORY"
                  : "PANDAS + SCIKIT-LEARN FORECASTER"}
              </span>
              <span className="text-[#989DA8]">{project.category}</span>
            </div>

            <svg
              viewBox="0 0 360 105"
              className="w-full h-28 rounded-lg border border-white/10 bg-[#111319] p-2"
              aria-label="Quantitative spending history and regression forecast preview"
            >
              <line
                x1="20"
                y1="86"
                x2="340"
                y2="86"
                stroke="rgba(255,255,255,0.12)"
              />
              {[38, 56, 46, 68, 58].map((h, idx) => (
                <rect
                  key={idx}
                  x={28 + idx * 45}
                  y={86 - h}
                  width="22"
                  height={h}
                  rx="2"
                  fill="#475569"
                />
              ))}
              {[72, 79].map((h, idx) => (
                <rect
                  key={idx}
                  x={253 + idx * 45}
                  y={86 - h}
                  width="22"
                  height={h}
                  rx="2"
                  fill="#FF2E36"
                />
              ))}
              <path
                d="M39 48 L84 30 L129 40 L174 18 L219 28 L264 14 L309 7"
                stroke="#F4F3EE"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                fill="none"
              />
            </svg>
          </div>
        )}

        <p className="font-mono text-[11px] text-[#686E7A] border-t border-white/[0.06] pt-3">
          {project.contribution}
        </p>
      </div>
    </div>
  );
}
