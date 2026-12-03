import React, { useState } from "react";
import { Check, Compass, Loader2, ArrowRight } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi } from "../services/careerApi";
import { DiscoveredPath } from "../types/career";

export function DiscoverView() {
  const {
    state,
    updateProfile,
    setDiscoveryResults,
    adoptNorthStarPath,
    setActiveModule,
  } = useCareer();

  const [major, setMajor] = useState(state.profile.major);
  const [year, setYear] = useState(state.profile.year);
  const [interests, setInterests] = useState(state.profile.interests);
  const [skillsInput, setSkillsInput] = useState(
    state.skills.map((s) => s.name).join(", ")
  );
  const [workStyle, setWorkStyle] = useState(state.profile.workStyle);
  const [goalTimeline, setGoalTimeline] = useState(state.profile.targetTimeline);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adoptedId, setAdoptedId] = useState<string | null>(null);

  const handleSynthesize = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const currentSkills = skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      updateProfile({
        major,
        year,
        interests,
        workStyle,
        targetTimeline: goalTimeline,
      });

      const res = await careerApi.discoverPaths({
        major,
        year,
        interests,
        currentSkills,
        workStyle,
        goalTimeline,
      });

      setDiscoveryResults(res.claritySummary, res.paths);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to synthesize career paths."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdopt = (path: DiscoveredPath) => {
    adoptNorthStarPath(path);
    setAdoptedId(path.id);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            01. Discover · Where should I start?
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Career Clarity & Direction Engine
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Map your academic background, curiosities, and working style into concrete career trajectories. Adopting a North Star updates your Roadmap, Skill Gaps, and Showcase automatically.
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs text-slate-500">Current Active North Star</p>
          <p className="text-sm font-semibold text-slate-900">
            {state.profile.northStarRole}
          </p>
        </div>
      </div>

      {/* Intake & Calibration Form */}
      <form
        onSubmit={handleSynthesize}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">
            Student Signal Calibration
          </h2>
          <span className="text-xs text-slate-500">
            Powered by Gemini Career Synthesis
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-700">
              Major / Field of Study
            </span>
            <input
              type="text"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              required
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-700">
              Academic Standing
            </span>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              required
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-700">
              Target Horizon
            </span>
            <input
              type="text"
              value={goalTimeline}
              onChange={(e) => setGoalTimeline(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              required
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-700">
              Interests & Problems You Enjoy Solving
            </span>
            <textarea
              rows={2}
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              required
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-medium text-slate-700">
              Current Skills (comma-separated)
            </span>
            <textarea
              rows={2}
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              required
            />
          </label>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <label className="flex-1 flex items-center gap-3">
            <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
              Work Style
            </span>
            <input
              type="text"
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Synthesizing Trajectories...
              </>
            ) : (
              <>
                <Compass className="w-4 h-4" />
                Generate Career Trajectories
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}
      </form>

      {/* Synthesis Note */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            Clarity Synthesis
          </p>
          <p className="text-sm text-slate-800 leading-relaxed">
            {state.claritySummary}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveModule("roadmap")}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
        >
          Proceed to Roadmap <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3 Career Trajectories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {state.discoveredPaths.map((path, index) => {
          const isCurrentNorthStar =
            state.profile.northStarRole.toLowerCase() ===
            path.title.toLowerCase();

          return (
            <article
              key={path.id}
              className={`bg-white border rounded-xl p-6 flex flex-col justify-between gap-6 ${
                isCurrentNorthStar
                  ? "border-blue-600 ring-1 ring-blue-600/15"
                  : "border-slate-200"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono-tabular">
                    0{index + 1}. {path.domain}
                  </span>
                  {isCurrentNorthStar && (
                    <span className="font-medium text-blue-600">
                      Active North Star
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {path.title}
                  </h3>
                  <p className="text-xs font-mono-tabular text-slate-500 mt-1">
                    {path.entryCompRange}
                  </p>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {path.fitRationale}
                </p>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Day-to-Day Reality
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {path.dayInLife}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700">
                    Core Skills Required
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {path.coreSkillsRequired.join(" · ")}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <p className="text-xs font-semibold text-amber-700">
                    Primary Gaps to Close
                  </p>
                  <p className="text-xs text-slate-600">
                    {path.missingSkills.length > 0
                      ? path.missingSkills.join(" · ")
                      : "Core prerequisites already strong"}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1">
                  <p className="text-xs font-semibold text-slate-700">
                    First 30-Day Step
                  </p>
                  <p className="text-xs text-slate-600">
                    {path.first30DaysStep}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAdopt(path)}
                className={`w-full py-2.5 px-4 text-sm font-medium rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                  isCurrentNorthStar
                    ? "bg-slate-900 text-white"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {isCurrentNorthStar || adoptedId === path.id ? (
                  <>
                    <Check className="w-4 h-4" />
                    Active North Star
                  </>
                ) : (
                  "Adopt as Active North Star"
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
