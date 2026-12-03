import React, { useState } from "react";
import { CheckSquare, Square, RefreshCw, Plus, Loader2 } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi, normalizeRoadmapPhases } from "../services/careerApi";

export function RoadmapView() {
  const {
    state,
    setRoadmap,
    toggleMilestone,
    addMilestone,
    computedMetrics,
  } = useCareer();

  const [targetWeeks, setTargetWeeks] = useState(16);
  const [isRecalibrating, setIsRecalibrating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [addingToPhase, setAddingToPhase] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newSkill, setNewSkill] = useState(
    state.skills[0]?.name || "System Design"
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
      deliverable: newDeliverable.trim() || "Verified artifact",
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
            02. Roadmap · What's next?
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Phased Career Execution Roadmap
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Sequenced for {state.profile.northStarRole}. Completing milestones automatically advances your linked skill readiness in Learn & Upskill.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <label className="flex items-center gap-2 text-xs text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <span>Horizon</span>
            <select
              value={targetWeeks}
              onChange={(e) => setTargetWeeks(Number(e.target.value))}
              className="font-mono-tabular font-medium text-slate-900 bg-transparent focus:outline-none"
            >
              <option value={8}>8 Weeks</option>
              <option value={12}>12 Weeks</option>
              <option value={16}>16 Weeks</option>
              <option value={24}>24 Weeks</option>
            </select>
          </label>

          <button
            type="button"
            onClick={handleRecalibrate}
            disabled={isRecalibrating}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isRecalibrating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Recalibrating...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                AI Recalibrate Roadmap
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
            Active Sequencing Strategy
          </p>
          <p className="text-sm text-slate-800 leading-relaxed">
            {state.roadmapStrategyNote}
          </p>
        </div>
        <div className="shrink-0 min-w-[200px] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Overall Completion</span>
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

      {/* 4 Roadmap Phases */}
      <div className="space-y-6">
        {state.roadmapPhases.map((phase) => {
          const doneCount = phase.milestones.filter((m) => m.completed).length;

          return (
            <section
              key={phase.phaseNumber}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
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
                    {doneCount}/{phase.milestones.length} done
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
                    Add Milestone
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
                      Milestone Title
                    </span>
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g., Implement Redis rate limiter benchmark"
                      className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                      required
                    />
                  </label>
                  <label className="space-y-1 block">
                    <span className="text-xs font-medium text-slate-700">
                      Linked Skill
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
                      type="submit"
                      className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap shrink-0"
                    >
                      Save
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-200">
                {phase.milestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => toggleMilestone(phase.phaseNumber, ms.id)}
                      className="flex items-start gap-3 text-left flex-1 group"
                    >
                      {ms.completed ? (
                        <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1">
                        <p
                          className={`text-sm font-medium ${
                            ms.completed
                              ? "line-through text-slate-400"
                              : "text-slate-900"
                          }`}
                        >
                          {ms.title}
                        </p>
                        <p className="text-xs text-slate-500">
                          Skill: {ms.linkedSkill} · Deliverable: {ms.deliverable}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-4 shrink-0 text-xs">
                      <span
                        className={`font-medium ${
                          ms.completed ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {ms.completed ? "Completed" : "Planned"}
                      </span>
                      <span className="font-mono-tabular text-slate-500 w-10 text-right">
                        {ms.estimatedHours}h
                      </span>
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
