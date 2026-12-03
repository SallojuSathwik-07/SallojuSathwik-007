import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Loader2,
  Send,
  Sparkles,
  ArrowRight,
  RotateCcw,
  RefreshCw,
} from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi } from "../services/careerApi";

const SUGGESTED_PROMPTS = [
  "What is my highest-leverage priority this week to unlock interviews?",
  "Propose a 2-week project draft that closes my Distributed Caching gap.",
  "How should I connect my hackathon participation to my Anthropic application?",
  "Draft a sharper Professional Identity headline for my target role.",
];

export function AgentPanel({ compact = false }: { compact?: boolean }) {
  const {
    state,
    activeModule,
    appendAgentMessage,
    applyAgentAction,
    clearAgentMessages,
    setActiveModule,
    setIsAgentDrawerOpen,
    computedMetrics,
  } = useCareer();

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.agentMessages.length, isLoading, error]);

  const sendPrompt = async (text: string, isRetry = false) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const nowTime = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const lastMsg = state.agentMessages[state.agentMessages.length - 1];
    const isDuplicateFailedPrompt =
      Boolean(error) &&
      lastMsg?.role === "user" &&
      lastMsg.content.trim() === trimmed;

    const historyBefore = (
      isDuplicateFailedPrompt
        ? state.agentMessages.slice(0, -1)
        : state.agentMessages
    ).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    if (!isRetry && !isDuplicateFailedPrompt) {
      appendAgentMessage({
        id: `msg-u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "user",
        content: trimmed,
        timestamp: nowTime,
      });
      setInput("");
    }

    setError(null);
    setLastFailedPrompt(null);
    setIsLoading(true);

    try {
      const allMilestones = state.roadmapPhases.flatMap((p) => p.milestones);
      const snapshot = {
        profile: state.profile,
        skills: state.skills.map((s) => ({
          name: s.name,
          currentLevel: s.currentLevel,
          targetLevel: s.targetLevel,
          verified: s.verified,
        })),
        roadmapProgress: {
          completed: allMilestones.filter((m) => m.completed).length,
          total: allMilestones.length,
          nextMilestones: allMilestones
            .filter((m) => !m.completed)
            .slice(0, 4)
            .map((m) => m.title),
        },
        projects: state.projects.map((p) => ({
          title: p.title,
          status: p.status,
        })),
        opportunities: state.opportunities.map((o) => ({
          title: o.title,
          deadline: o.deadline,
          status: o.status,
        })),
        jobs: state.jobs.map((j) => ({
          company: j.company,
          role: j.role,
          stage: j.stage,
        })),
        workflowsSummary: {
          enabledAutomations: state.workflows.filter((w) => w.enabled).length,
          pendingApprovals: computedMetrics.pendingApprovalsCount,
          artifactsCount: state.artifacts.length,
          connectedIntegrations: state.integrations
            .filter((i) => i.connected)
            .map((i) => i.name),
        },
      };

      const res = await careerApi.askCareerAgent({
        message: trimmed,
        activeModule,
        careerSnapshot: snapshot,
        history: historyBefore,
      });

      appendAgentMessage({
        id: `msg-a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "assistant",
        content: res.reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        connectedInsights: Array.isArray(res.connectedInsights)
          ? res.connectedInsights
          : [],
        suggestedActions: Array.isArray(res.suggestedActions)
          ? res.suggestedActions.map((a, idx) => ({
              ...a,
              id: a.id || `act-${Date.now()}-${idx}`,
            }))
          : [],
      });
    } catch (err) {
      setLastFailedPrompt(trimmed);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach AI Career Agent."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const getTargetModuleForAction = (actionType: string) => {
    const norm = (actionType || "").trim().toUpperCase();
    if (norm === "ADD_ROADMAP_MILESTONE") return "roadmap" as const;
    if (norm === "ADD_SKILL_TARGET") return "learn" as const;
    if (norm === "ADD_PROJECT_DRAFT") return "showcase" as const;
    return "identity" as const;
  };

  return (
    <div
      className={`flex flex-col bg-white ${
        compact
          ? "h-full"
          : "border border-slate-200 rounded-xl h-[calc(100vh-14rem)] min-h-[540px]"
      }`}
    >
      {/* Context Summary Strip */}
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Connected Context:{" "}
          <strong className="text-slate-900">
            {state.profile.northStarRole}
          </strong>
        </span>

        <div className="flex items-center gap-4">
          <span className="font-mono-tabular">
            {state.skills.filter((s) => s.verified).length}/{state.skills.length}{" "}
            skills · {state.projects.length} builds · {state.jobs.length} roles
          </span>
          {state.agentMessages.length > 1 && (
            <button
              type="button"
              onClick={() => {
                clearAgentMessages();
                setError(null);
                setLastFailedPrompt(null);
              }}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {state.agentMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col gap-2 ${
              msg.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-50 border border-slate-200 text-slate-800"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>

              {msg.connectedInsights && msg.connectedInsights.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-1">
                  <p className="text-xs font-semibold text-slate-600">
                    Connected Graph Signals
                  </p>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {msg.connectedInsights.map((ins, i) => (
                      <li key={i}>• {ins}</li>
                    ))}
                  </ul>
                </div>
              )}

              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-700">
                    Executable CareerOS Actions
                  </p>
                  {msg.suggestedActions.map((action, idx) => (
                    <div
                      key={`${action.id || "act"}-${idx}`}
                      className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-slate-900">
                          {action.label}
                        </p>
                        <p className="text-xs text-slate-500">
                          {action.description}
                        </p>
                      </div>

                      {action.applied ? (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModule(
                              getTargetModuleForAction(action.actionType)
                            );
                            if (compact) setIsAgentDrawerOpen(false);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Applied · View
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => applyAgentAction(msg.id, action)}
                          className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                        >
                          Apply Action
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <span className="text-[11px] font-mono-tabular text-slate-400">
              {msg.role === "user" ? state.profile.name : "CareerOS Agent"} ·{" "}
              {msg.timestamp}
            </span>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            Reasoning across your CareerOS profile, skills, and deadlines...
          </div>
        )}

        {error && (
          <div className="p-3.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>{error}</span>
            {lastFailedPrompt && (
              <button
                type="button"
                disabled={isLoading}
                onClick={() => void sendPrompt(lastFailedPrompt, true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-800 bg-white border border-red-200 rounded-md hover:bg-red-100/60 whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3 h-3" />
                Retry
              </button>
            )}
          </div>
        )}

        <div ref={feedEndRef} />
      </div>

      {/* Quick Prompts + Composer */}
      <div className="border-t border-slate-200 p-4 space-y-3 bg-white">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SUGGESTED_PROMPTS.map((promptText, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isLoading}
              onClick={() => void sendPrompt(promptText)}
              className="px-3 py-1.5 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200/70 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {promptText}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask your AI Career Agent to plan, connect modules, or propose next steps..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export function AgentView() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <p className="text-xs font-medium text-blue-600">
          08. Your AI Career Agent · Make everything connected.
        </p>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-blue-600" />
          Connected AI Career Strategist
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Ask questions across your entire journey. Your Career Agent reads your live North Star, skill gaps, projects, workflows, and deadlines—and can directly update your Roadmap, Skills, Showcase, or Identity in one click.
        </p>
      </div>

      <AgentPanel />
    </div>
  );
}
