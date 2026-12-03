import React, { useState } from "react";
import {
  CheckSquare,
  Square,
  Hammer,
  Loader2,
  ExternalLink,
  Code2,
} from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi } from "../services/careerApi";

export function ShowcaseView() {
  const { state, addProject, toggleProjectStep, updateProject } = useCareer();

  const [focusTheme, setFocusTheme] = useState("");
  const [isArchitecting, setIsArchitecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const skillGaps = state.skills
    .filter((s) => s.currentLevel < s.targetLevel)
    .map((s) => s.name);

  const handleArchitectProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsArchitecting(true);
    setError(null);
    try {
      const blueprint = await careerApi.architectProject({
        northStarRole: state.profile.northStarRole,
        skillGaps:
          skillGaps.length > 0
            ? skillGaps
            : state.skills.slice(0, 3).map((s) => s.name),
        focusTheme:
          focusTheme.trim() || "Developer productivity and reliability tooling",
      });

      addProject({
        title: blueprint.title,
        tagline: blueprint.tagline,
        problemStatement: blueprint.problemStatement,
        status: "planned",
        architectureStack: blueprint.architectureStack,
        targetSkills: blueprint.targetSkills,
        buildSteps: blueprint.buildSteps,
        completedSteps: [],
        resumeBullet: blueprint.resumeBulletDraft,
        repoUrl: "",
        demoUrl: "",
        featuredOnResume: true,
      });
      setFocusTheme("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to architect project blueprint."
      );
    } finally {
      setIsArchitecting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            04. Build & Showcase · What can I create?
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Proof-of-Work Project Studio
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Turn open skill gaps into concrete engineering artifacts. Checking off build milestones transitions projects to Shipped and syncs them directly to your Professional Identity.
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs text-slate-500">Targeting Skill Gaps</p>
          <p className="text-xs font-medium text-slate-900">
            {skillGaps.length > 0
              ? skillGaps.join(" · ")
              : "All core skills at target"}
          </p>
        </div>
      </div>

      {/* AI Project Architect */}
      <form
        onSubmit={handleArchitectProject}
        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center gap-4"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Architect a New Proof-of-Work Project Closing Your Active Gaps
          </label>
          <input
            type="text"
            value={focusTheme}
            onChange={(e) => setFocusTheme(e.target.value)}
            placeholder="Optional theme (e.g., Distributed log analyzer, AI prompt debugger, fintech ledger)"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <button
          type="submit"
          disabled={isArchitecting}
          className="md:mt-5 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {isArchitecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Architecting Blueprint...
            </>
          ) : (
            <>
              <Hammer className="w-4 h-4" />
              Generate Project Blueprint
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Project Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {state.projects.map((project) => {
          const hasImage = project.coverImage && !failedImages[project.id];
          const statusLabel =
            project.status === "shipped"
              ? "Shipped"
              : project.status === "in_progress"
                ? "In Progress"
                : "Planned";
          const statusColor =
            project.status === "shipped"
              ? "text-emerald-700"
              : project.status === "in_progress"
                ? "text-amber-700"
                : "text-slate-600";

          return (
            <article
              key={project.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-16/9 w-full bg-slate-100 border-b border-slate-200 relative overflow-hidden">
                {hasImage ? (
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50 flex flex-col items-center justify-center p-6 text-center">
                    <Code2 className="w-8 h-8 text-slate-400 mb-2" />
                    <p className="text-sm font-semibold text-slate-700">
                      {project.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {project.architectureStack.join(" · ")}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-medium ${statusColor}`}>
                      {statusLabel} · {project.completedSteps.length}/
                      {project.buildSteps.length} steps
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateProject(project.id, {
                          featuredOnResume: !project.featuredOnResume,
                        })
                      }
                      className={`text-xs font-medium transition-colors ${
                        project.featuredOnResume
                          ? "text-blue-600"
                          : "text-slate-400 hover:text-slate-700"
                      }`}
                    >
                      {project.featuredOnResume
                        ? "Synced to Resume"
                        : "Add to Resume"}
                    </button>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {project.title}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      {project.tagline}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {project.problemStatement}
                  </p>

                  <p className="text-xs text-slate-500">
                    Stack: {project.architectureStack.join(" · ")}
                  </p>

                  {/* Build Steps Checklist */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <p className="text-xs font-semibold text-slate-700">
                      Execution Checklist
                    </p>
                    {project.buildSteps.map((step, idx) => {
                      const done = project.completedSteps.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleProjectStep(project.id, idx)}
                          className="w-full flex items-start gap-2.5 text-left text-xs py-1 group"
                        >
                          {done ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 group-hover:text-blue-600 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={
                              done
                                ? "line-through text-slate-400"
                                : "text-slate-700"
                            }
                          >
                            {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Resume Bullet & Links */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-700">
                      Resume Impact Draft
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {project.resumeBullet}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="url"
                      value={project.repoUrl}
                      onChange={(e) =>
                        updateProject(project.id, { repoUrl: e.target.value })
                      }
                      placeholder="GitHub repo URL"
                      className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={project.demoUrl}
                        onChange={(e) =>
                          updateProject(project.id, { demoUrl: e.target.value })
                        }
                        placeholder="Live demo URL"
                        className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none"
                      />
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-slate-500 hover:text-slate-900"
                          title="Open repository"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
