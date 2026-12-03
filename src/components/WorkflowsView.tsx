import React, { useState } from "react";
import {
  Play,
  Plus,
  Check,
  X,
  Download,
  Copy,
  ChevronDown,
  ChevronRight,
  Globe,
  FileSpreadsheet,
  Presentation,
  FileCode2,
  FileText,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { useCareer } from "../context/CareerContext";
import {
  CareerEventName,
  GeneratedArtifact,
  WorkflowTriggerType,
} from "../types/career";

export function WorkflowsView() {
  const {
    state,
    toggleWorkflow,
    addWorkflow,
    runWorkflowNow,
    resolveWorkflowApproval,
    computedMetrics,
  } = useCareer();

  const [activeTab, setActiveTab] = useState<
    "runner" | "runs" | "artifacts" | "approvals"
  >("runner");

  // Ad-hoc Multi-Step Task Composer
  const [selectedWfId, setSelectedWfId] = useState(
    state.workflows[0]?.id || ""
  );
  const [taskQuery, setTaskQuery] = useState(
    "Anthropic & Linear engineering interview expectations for TypeScript AI systems interns 2026"
  );
  const [targetUrl, setTargetUrl] = useState("https://linear.app");
  const [artifactFormat, setArtifactFormat] = useState<
    "csv" | "slides" | "code" | "markdown"
  >("markdown");
  const [isRunning, setIsRunning] = useState(false);

  // New Automation Creator
  const [showNewWf, setShowNewWf] = useState(false);
  const [newWfName, setNewWfName] = useState("");
  const [newWfDesc, setNewWfDesc] = useState("");
  const [newWfTrigger, setNewWfTrigger] =
    useState<WorkflowTriggerType>("scheduled");
  const [newWfCron, setNewWfCron] = useState("Every Friday · 09:00 AM");
  const [newWfEvent, setNewWfEvent] =
    useState<CareerEventName>("skill.verified");
  const [newWfFormat, setNewWfFormat] = useState<
    "csv" | "slides" | "code" | "markdown"
  >("csv");
  const [newWfApproval, setNewWfApproval] = useState(true);

  // Debugger & Artifact Preview
  const [expandedRunId, setExpandedRunId] = useState<string | null>(
    state.workflowRuns[0]?.id || null
  );
  const [previewArtifact, setPreviewArtifact] =
    useState<GeneratedArtifact | null>(state.artifacts[0] || null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pendingRuns = state.workflowRuns.filter(
    (r) => r.status === "awaiting_approval"
  );

  const handleRunCustomTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedWfId || state.workflows[0]?.id;
    if (!targetId) return;

    setIsRunning(true);
    setActiveTab("runs");
    try {
      await runWorkflowNow(targetId, {
        query: taskQuery.trim(),
        targetUrl: targetUrl.trim(),
        format: artifactFormat,
        triggerSource: "Manual Multi-Step Task",
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleCreateWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWfName.trim()) return;
    addWorkflow({
      name: newWfName.trim(),
      description:
        newWfDesc.trim() ||
        "Automated multi-step workflow connected to CareerOS.",
      triggerType: newWfTrigger,
      scheduleCron: newWfTrigger === "scheduled" ? newWfCron : undefined,
      eventTrigger: newWfTrigger === "event" ? newWfEvent : undefined,
      enabled: true,
      requiresApproval: newWfApproval,
      researchQuery: newWfName.trim(),
      artifactFormat: newWfFormat,
      steps: [
        {
          id: `s-${Date.now()}-1`,
          name: "Web Research & Grounding",
          kind: "web_research",
          description: "Search live web context and extract relevant insights.",
        },
        {
          id: `s-${Date.now()}-2`,
          name: "CareerGraph Diff & Synthesis",
          kind: "synthesize",
          description: "Align findings with skills and roadmap milestones.",
        },
        {
          id: `s-${Date.now()}-3`,
          name: `Generate ${newWfFormat.toUpperCase()} Artifact`,
          kind: "generate_artifact",
          description: "Compile downloadable file artifact.",
        },
        ...(newWfApproval
          ? [
              {
                id: `s-${Date.now()}-4`,
                name: "Human Approval Gate",
                kind: "approval_gate" as const,
                description: "Pause for explicit user approval before state write.",
              },
            ]
          : []),
      ],
    });
    setNewWfName("");
    setNewWfDesc("");
    setShowNewWf(false);
  };

  const downloadArtifact = (art: GeneratedArtifact) => {
    const mime =
      art.format === "csv"
        ? "text/csv"
        : art.format === "code"
          ? "text/typescript"
          : "text/markdown";
    const blob = new Blob([art.content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = art.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyArtifact = async (art: GeneratedArtifact) => {
    await navigator.clipboard.writeText(art.content);
    setCopiedId(art.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const renderFormatIcon = (fmt: GeneratedArtifact["format"]) => {
    if (fmt === "csv") return <FileSpreadsheet className="w-4 h-4 text-emerald-600" />;
    if (fmt === "slides") return <Presentation className="w-4 h-4 text-blue-600" />;
    if (fmt === "code") return <FileCode2 className="w-4 h-4 text-slate-700" />;
    return <FileText className="w-4 h-4 text-slate-600" />;
  };

  const renderCsvTable = (csv: string) => {
    const rows = csv
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => line.split(",").map((cell) => cell.trim()));
    if (rows.length === 0) return null;
    const [headers, ...body] = rows;
    return (
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
              {headers.map((h, i) => (
                <th key={i} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {body.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-slate-50/70">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="py-2 px-3 text-slate-700 tabular-nums">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            09. Workflows & Agents · Multi-Step Automation Engine
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Autonomous Career Workflows & Artifacts
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Execute multi-step research, browser synthesis, scheduled and event-triggered automations, file/spreadsheet/slide/code generation, and human-approved state updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: "runner", label: "Automations" },
                {
                  id: "approvals",
                  label: `Approvals (${computedMetrics.pendingApprovalsCount})`,
                },
                {
                  id: "runs",
                  label: `Monitor (${state.workflowRuns.length})`,
                },
                {
                  id: "artifacts",
                  label: `Artifacts (${state.artifacts.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  activeTab === tab.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Multi-Step Task Launcher (Always Reachable) */}
      <form
        onSubmit={handleRunCustomTask}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Launch Multi-Step Research & Artifact Task
            </h2>
            <p className="text-xs text-slate-500">
              Combines live Google Search / URL grounding, CareerGraph diffing, artifact generation, and safety policy checks.
            </p>
          </div>
          <span className="text-xs font-mono-tabular text-slate-500">
            Max {state.safetyPolicy.maxStepsPerExecution} steps ·{" "}
            {state.safetyPolicy.allowLiveWebGrounding
              ? "Live Web Grounding On"
              : "Offline Synthesis"}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <label className="md:col-span-4 space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              Workflow Pipeline
            </span>
            <select
              value={selectedWfId}
              onChange={(e) => setSelectedWfId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {state.workflows.map((wf) => (
                <option key={wf.id} value={wf.id}>
                  {wf.name}
                </option>
              ))}
            </select>
          </label>

          <label className="md:col-span-4 space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              Research Goal / Synthesis Prompt
            </span>
            <input
              type="text"
              value={taskQuery}
              onChange={(e) => setTaskQuery(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              required
            />
          </label>

          <label className="md:col-span-2 space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              Target URL (Allowlisted)
            </span>
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://linear.app"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </label>

          <label className="md:col-span-2 space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              Output Artifact
            </span>
            <select
              value={artifactFormat}
              onChange={(e) =>
                setArtifactFormat(
                  e.target.value as "csv" | "slides" | "code" | "markdown"
                )
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="markdown">Brief (.md)</option>
              <option value="csv">Spreadsheet (.csv)</option>
              <option value="slides">Presentation (Slides)</option>
              <option value="code">Code Scaffold (.ts)</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Domains outside your Safety Allowlist ({state.safetyPolicy.allowedDomains.join(", ")}) are automatically blocked.
          </p>
          <button
            type="submit"
            disabled={isRunning}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Executing Pipeline...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run Multi-Step Workflow
              </>
            )}
          </button>
        </div>
      </form>

      {/* TAB 1: Scheduled & Event-Triggered Automations */}
      {activeTab === "runner" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Scheduled & Event-Triggered Workflows
              </h2>
              <p className="text-xs text-slate-500">
                Event workflows fire automatically when you ship projects, verify skills, register for hackathons, or reach interviews.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewWf(!showNewWf)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              New Automation
            </button>
          </div>

          {showNewWf && (
            <form
              onSubmit={handleCreateWorkflow}
              className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
            >
              <label className="md:col-span-2 space-y-1 block">
                <span className="text-xs font-medium text-slate-700">
                  Workflow Name
                </span>
                <input
                  type="text"
                  value={newWfName}
                  onChange={(e) => setNewWfName(e.target.value)}
                  placeholder="e.g., Weekly GitHub & Skill Audit"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  required
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-medium text-slate-700">
                  Trigger Type
                </span>
                <select
                  value={newWfTrigger}
                  onChange={(e) =>
                    setNewWfTrigger(e.target.value as WorkflowTriggerType)
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="scheduled">Scheduled</option>
                  <option value="event">Event-Triggered</option>
                  <option value="manual">Manual</option>
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-medium text-slate-700">
                  {newWfTrigger === "event" ? "Event Hook" : "Schedule"}
                </span>
                {newWfTrigger === "event" ? (
                  <select
                    value={newWfEvent}
                    onChange={(e) =>
                      setNewWfEvent(e.target.value as CareerEventName)
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="project.shipped">project.shipped</option>
                    <option value="skill.verified">skill.verified</option>
                    <option value="job.interviewing">job.interviewing</option>
                    <option value="opportunity.registered">
                      opportunity.registered
                    </option>
                  </select>
                ) : (
                  <input
                    type="text"
                    value={newWfCron}
                    onChange={(e) => setNewWfCron(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                )}
              </label>
              <label className="space-y-1 block">
                <span className="text-xs font-medium text-slate-700">
                  Artifact
                </span>
                <select
                  value={newWfFormat}
                  onChange={(e) =>
                    setNewWfFormat(
                      e.target.value as "csv" | "slides" | "code" | "markdown"
                    )
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="csv">CSV Sheet</option>
                  <option value="slides">Slides</option>
                  <option value="code">Code</option>
                  <option value="markdown">Brief</option>
                </select>
              </label>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={newWfApproval}
                    onChange={(e) => setNewWfApproval(e.target.checked)}
                    className="accent-blue-600"
                  />
                  Approval
                </label>
                <button
                  type="submit"
                  className="flex-1 px-3 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {state.workflows.map((wf) => (
              <div
                key={wf.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-blue-600 capitalize">
                      {wf.triggerType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {wf.scheduleCron ||
                        (wf.eventTrigger ? `on:${wf.eventTrigger}` : "On-demand")}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {wf.requiresApproval
                        ? "Human Approval Required"
                        : "Autonomous"}
                    </span>
                    {wf.lastRunAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">
                          Last run {wf.lastRunAt}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {wf.name}
                  </h3>
                  <p className="text-sm text-slate-600">{wf.description}</p>
                  <p className="text-xs text-slate-500">
                    Steps: {wf.steps.map((s) => s.name).join(" -> ")}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleWorkflow(wf.id)}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      wf.enabled
                        ? "border-emerald-200 bg-emerald-50/70 text-emerald-700"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                    }`}
                  >
                    {wf.enabled ? "Enabled" : "Paused"}
                  </button>
                  <button
                    type="button"
                    disabled={isRunning}
                    onClick={() => {
                      setActiveTab("runs");
                      void runWorkflowNow(wf.id);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Run Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: Human Approvals & Safety Controls Queue */}
      {activeTab === "approvals" && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Human Approval Gate Queue
            </h2>
            <p className="text-xs text-slate-500">
              Workflows proposing mutations to your Roadmap or Professional Identity pause here until explicitly approved.
            </p>
          </div>

          {pendingRuns.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              No workflow runs awaiting approval right now. Trigger a workflow or move a job to Interviewing to test event-triggered approval gates.
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {pendingRuns.map((run) => (
                <div
                  key={run.id}
                  className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2 text-xs text-amber-700 font-medium">
                      <ShieldAlert className="w-4 h-4" />
                      <span>Awaiting Human Approval · {run.startedAt}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {run.workflowName}
                    </h3>
                    <p className="text-sm text-slate-700">
                      {run.approvalSummary}
                    </p>
                    <p className="text-xs text-slate-500">
                      Trigger: {run.triggerSource}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => resolveWorkflowApproval(run.id, false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50 whitespace-nowrap"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveWorkflowApproval(run.id, true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve & Apply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: Workflow Monitoring & Step-Level Debugging */}
      {activeTab === "runs" && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Execution Monitor & Step Debugger
            </h2>
            <p className="text-xs text-slate-500">
              Inspect step-by-step inputs, outputs, latency, and errors for every executed workflow run.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {state.workflowRuns.map((run) => {
              const isOpen = expandedRunId === run.id;
              const statusColor =
                run.status === "completed"
                  ? "text-emerald-700"
                  : run.status === "awaiting_approval"
                    ? "text-amber-700"
                    : run.status === "failed" || run.status === "rejected"
                      ? "text-red-700"
                      : "text-blue-600";

              return (
                <div key={run.id} className="p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRunId(isOpen ? null : run.id)
                      }
                      className="flex items-center gap-3 text-left min-w-0"
                    >
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {run.workflowName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {run.triggerSource} · {run.startedAt}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-4 shrink-0 text-xs">
                      <span className={`font-semibold capitalize ${statusColor}`}>
                        {run.status.replace("_", " ")}
                      </span>
                      <span className="font-mono-tabular text-slate-500">
                        {run.totalDurationMs}ms
                      </span>
                      {run.artifactId && (
                        <button
                          type="button"
                          onClick={() => {
                            const found = state.artifacts.find(
                              (a) => a.id === run.artifactId
                            );
                            if (found) {
                              setPreviewArtifact(found);
                              setActiveTab("artifacts");
                            }
                          }}
                          className="text-blue-600 font-medium hover:underline whitespace-nowrap"
                        >
                          View Artifact
                        </button>
                      )}
                      {run.status === "awaiting_approval" && (
                        <button
                          type="button"
                          onClick={() => setActiveTab("approvals")}
                          className="text-amber-700 font-medium hover:underline whitespace-nowrap"
                        >
                          Review Gate
                        </button>
                      )}
                    </div>
                  </div>

                  {isOpen && (
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                            <th className="py-2.5 px-4">Step</th>
                            <th className="py-2.5 px-3">Type</th>
                            <th className="py-2.5 px-3">Input</th>
                            <th className="py-2.5 px-3">Output / Error</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-4 text-right">Duration</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {run.traces.map((t, idx) => (
                            <tr key={`${t.stepId}-${idx}`}>
                              <td className="py-2.5 px-4 font-medium text-slate-900">
                                {idx + 1}. {t.name}
                              </td>
                              <td className="py-2.5 px-3 font-mono-tabular text-slate-500">
                                {t.kind}
                              </td>
                              <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate">
                                {t.inputSummary}
                              </td>
                              <td className="py-2.5 px-3 text-slate-700 max-w-sm">
                                {t.error ? (
                                  <span className="text-red-700">{t.error}</span>
                                ) : (
                                  t.outputSummary
                                )}
                              </td>
                              <td className="py-2.5 px-3 capitalize font-medium text-slate-700">
                                {t.status.replace("_", " ")}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono-tabular text-slate-500">
                                {t.durationMs}ms
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: Generated Spreadsheets, Slides, Code & Briefs */}
      {activeTab === "artifacts" && (
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-semibold text-slate-900">
                Generated Files & Deliverables
              </h2>
            </div>
            {state.artifacts.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => setPreviewArtifact(art)}
                className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                  previewArtifact?.id === art.id
                    ? "bg-blue-50/50"
                    : "hover:bg-slate-50"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {renderFormatIcon(art.format)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {art.title}
                  </p>
                  <p className="text-xs font-mono-tabular text-slate-500 truncate">
                    {art.filename} · {art.createdAt}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            {previewArtifact ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono-tabular text-blue-600 uppercase">
                      {previewArtifact.format} · {previewArtifact.filename}
                    </p>
                    <h2 className="text-lg font-bold text-slate-900">
                      {previewArtifact.title}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {previewArtifact.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyArtifact(previewArtifact)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                    >
                      {copiedId === previewArtifact.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadArtifact(previewArtifact)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                </div>

                {previewArtifact.format === "csv" ? (
                  renderCsvTable(previewArtifact.content)
                ) : (
                  <pre className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono-tabular text-slate-800 whitespace-pre-wrap overflow-x-auto leading-relaxed max-h-[460px]">
                    {previewArtifact.content}
                  </pre>
                )}

                {previewArtifact.sources &&
                  previewArtifact.sources.length > 0 && (
                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-blue-600" />
                        Grounded Web Sources
                      </p>
                      <ul className="space-y-1 text-xs">
                        {previewArtifact.sources.map((src, idx) => (
                          <li key={idx}>
                            <a
                              href={src.uri}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:underline break-all"
                            >
                              {src.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </>
            ) : (
              <p className="text-sm text-slate-500">
                Select an artifact to preview or download.
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
