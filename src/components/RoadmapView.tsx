import React, { useState } from "react";
import { CheckSquare, Square, RefreshCw, Plus, Loader2, Play, HelpCircle, CheckCircle } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi, normalizeRoadmapPhases } from "../services/careerApi";

export function RoadmapView() {
  const {
    state,
    setRoadmap,
    toggleMilestone,
    addMilestone,
    computedMetrics,
    setIsAgentDrawerOpen,
  } = useCareer();

  const [targetWeeks, setTargetWeeks] = useState(16);
  const [isRecalibrating, setIsRecalibrating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [addingToPhase, setAddingToPhase] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newSkill, setNewSkill] = useState(
    state.skills[0]?.name || "Core Skills"
  );
  const [newDeliverable, setNewDeliverable] = useState("");
  const [newHours, setNewHours] = useState(8);

  const handleRecalibrate = async () => {
    setIsRecalibrating(true);
    setError(null);
    try {
      const res = await careerApi.calibrateRoadmap({
        northStarRole: state.profile.northStarRole,
        currentSkills: state.skills.map((s) => ({
          name: s.name,
          currentLevel: s.currentLevel,
        })),
        shippedProjects: state.projects
          .filter((p) => p.status === "shipped")
          .map((p) => p.title),
        targetWeeks,
      });
      setRoadmap(res.strategyNote, normalizeRoadmapPhases(res.phases));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to recalibrate roadmap."
      );
    } finally {
      setIsRecalibrating(false);
    }
  };

  const handleAddMilestoneSubmit = (
    e: React.FormEvent,
    phaseNumber: number
  ) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addMilestone(phaseNumber, {
      title: newTitle.trim(),
      linkedSkill: newSkill.trim() || "Core Engineering",
      deliverable: newDeliverable.trim() || "Completed step",
      estimatedHours: Number(newHours) || 8,
    });
    setNewTitle("");
    setNewDeliverable("");
    setAddingToPhase(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            02. Roadmap · Your step-by-step plan
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Your Four-Week Execution Plan
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Follow these simple steps toward your goal ({state.profile.northStarRole}). Completing steps updates your skill progress automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <span>Timeline</span>
            <select
              value={targetWeeks}
              onChange={(e) => setTargetWeeks(Number(e.target.value))}
              className="font-mono-tabular font-medium text-slate-900 bg-transparent focus:outline-none"
            >
              <option value={8}>8 Weeks</option>
              <option value={12}>12 Weeks</option>
              <option value={16}>16 Weeks</option>
            </select>
          </label>

          <button
            type="button"
            onClick={handleRecalibrate}
            disabled={isRecalibrating}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            {isRecalibrating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Updating plan...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                Refresh Plan
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Strategy Summary & Progress */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Plan Overview
          </p>
          <p className="text-sm text-slate-800 leading-relaxed">
            {state.roadmapStrategyNote}
          </p>
        </div>
        <div className="shrink-0 min-w-[200px] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Overall Progress</span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {computedMetrics.completedMilestones}/{computedMetrics.totalMilestones} ({computedMetrics.roadmapPct}%)
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${computedMetrics.roadmapPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Roadmap Phases with Beginner Milestone Breakdown */}
      <div className="space-y-6">
        {state.roadmapPhases.map((phase) => {
          const doneCount = phase.milestones.filter((m) => m.completed).length;

          return (
            <section
              key={phase.phaseNumber}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs"
            >
              <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-blue-600">
                      Phase 0{phase.phaseNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{phase.timeframe}</span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {phase.title}
                  </h2>
                  <p className="text-xs text-slate-600">{phase.objective}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs font-mono-tabular text-slate-600">
                    {doneCount}/{phase.milestones.length} completed
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAddingToPhase(
                        addingToPhase === phase.phaseNumber
                          ? null
                          : phase.phaseNumber
                      )
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Step
                  </button>
                </div>
              </div>

              {addingToPhase === phase.phaseNumber && (
                <form
                  onSubmit={(e) => handleAddMilestoneSubmit(e, phase.phaseNumber)}
                  className="px-6 py-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
                >
                  <label className="space-y-1 block md:col-span-2">
                    <span className="text-xs font-medium text-slate-700">
                      Step Title
                    </span>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g., Complete beginner tutorial on JavaScript"
                      className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                      required
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs font-medium text-slate-700">
                      Skill Focus
                    </span>
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                    />
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={newHours}
                      onChange={(e) => setNewHours(Number(e.target.value))}
                      className="w-20 px-2.5 py-1.5 text-sm font-mono-tabular border border-slate-200 rounded-lg bg-white"
                      title="Estimated hours"
                    />
                    <button
                      type="button"
                      onClick={(e) => handleAddMilestoneSubmit(e, phase.phaseNumber)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap shrink-0"
                    >
                      Save
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-200">
                {phase.milestones.map((ms, index) => (
                  <div
                    key={ms.id}
                    className="px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                          Step {index + 1}
                        </span>
                        <span className="text-xs text-slate-500 font-mono-tabular">
                          Estimated time: {ms.estimatedHours} hours
                        </span>
                      </div>
                      <h3 className={`text-sm font-semibold ${ms.completed ? "line-through text-slate-400" : "text-slate-900"}`}>
                        {ms.title}
                      </h3>
                      <p className="text-xs text-slate-600">
                        What you need: Focus on <strong className="text-slate-800">{ms.linkedSkill}</strong>. Deliverable: {ms.deliverable}.
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleMilestone(phase.phaseNumber, ms.id)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                          ms.completed
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                        }`}
                      >
                        {ms.completed ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            Completed
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            Start this step
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsAgentDrawerOpen(true)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                        I need help
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
