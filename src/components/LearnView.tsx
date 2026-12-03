import React, { useState } from "react";
import { CheckCircle2, GraduationCap, Loader2, Plus } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi, QuizResponse } from "../services/careerApi";
import { SkillItem } from "../types/career";

export function LearnView() {
  const { state, updateSkillLevel, addSkill } = useCareer();
  const [filter, setFilter] = useState<"all" | "gaps" | "verified">("all");
  const [activeQuizSkill, setActiveQuizSkill] = useState<SkillItem | null>(null);
  const [quizData, setQuizData] = useState<QuizResponse | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const [showAddSkill, setShowAddSkill] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillCategory, setNewSkillCategory] = useState("Core Engineering");
  const [newSkillResource, setNewSkillResource] = useState("");

  const filteredSkills = state.skills.filter((s) => {
    if (filter === "gaps") return s.currentLevel < s.targetLevel;
    if (filter === "verified") return s.verified;
    return true;
  });

  const startDiagnosticQuiz = async (skill: SkillItem) => {
    setActiveQuizSkill(skill);
    setQuizData(null);
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizError(null);
    setQuizLoading(true);

    try {
      const res = await careerApi.generateSkillQuiz({
        skillName: skill.name,
        northStarRole: state.profile.northStarRole,
        currentLevel: skill.currentLevel,
      });
      setQuizData(res);
    } catch (err) {
      setQuizError(
        err instanceof Error ? err.message : "Failed to load diagnostic check."
      );
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    if (!quizData || !activeQuizSkill) return;
    setQuizSubmitted(true);
    const correctCount = quizData.questions.reduce(
      (acc, q, idx) => (selectedAnswers[idx] === q.correctIndex ? acc + 1 : acc),
      0
    );
    if (correctCount >= 2) {
      updateSkillLevel(
        activeQuizSkill.id,
        Math.max(activeQuizSkill.currentLevel + 15, activeQuizSkill.targetLevel),
        true
      );
    }
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    addSkill({
      name: newSkillName.trim(),
      category: newSkillCategory.trim() || "Engineering",
      currentLevel: 35,
      targetLevel: 85,
      verified: false,
      recommendedResource:
        newSkillResource.trim() || `${newSkillName.trim()} Practical Lab`,
      resourceDuration: "8 hrs",
    });
    setNewSkillName("");
    setNewSkillResource("");
    setShowAddSkill(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            03. Learn & Upskill · What should I learn?
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Skill Gap Matrix & Diagnostic Verification
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Focus strictly on the competencies required for {state.profile.northStarRole}. Pass a 3-question applied diagnostic check to mark a skill verified.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(["all", "gaps", "verified"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "all"
                  ? "All Skills"
                  : tab === "gaps"
                    ? "Active Gaps"
                    : "Verified"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddSkill(!showAddSkill)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Track Skill
          </button>
        </div>
      </div>

      {showAddSkill && (
        <form
          onSubmit={handleCreateSkill}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Skill Name</span>
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="e.g., GraphQL Federation"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              required
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Category</span>
            <input
              type="text"
              value={newSkillCategory}
              onChange={(e) => setNewSkillCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              Learning Resource
            </span>
            <input
              type="text"
              value={newSkillResource}
              onChange={(e) => setNewSkillResource(e.target.value)}
              placeholder="Course or documentation track"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </label>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            Add to Matrix
          </button>
        </form>
      )}

      {/* Skill Gap Data Grid */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50/70">
              <th className="py-3.5 px-6">Skill & Learning Track</th>
              <th className="py-3.5 px-4 text-right">Current</th>
              <th className="py-3.5 px-4 text-right">Target</th>
              <th className="py-3.5 px-4">Readiness Status</th>
              <th className="py-3.5 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {filteredSkills.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-6 text-center text-slate-500">
                  No skills match this filter. Switch filters or add a new target skill.
                </td>
              </tr>
            ) : (
              filteredSkills.map((skill) => {
                const gap = skill.targetLevel - skill.currentLevel;
                return (
                  <tr
                    key={skill.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <p className="font-semibold text-slate-900">{skill.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {skill.category} · {skill.recommendedResource} · {skill.resourceDuration}
                      </p>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={skill.currentLevel}
                          onChange={(e) =>
                            updateSkillLevel(skill.id, Number(e.target.value))
                          }
                          className="w-20 accent-blue-600"
                          aria-label={`${skill.name} proficiency`}
                        />
                        <span className="font-mono-tabular text-xs font-medium text-slate-900 w-9 text-right">
                          {skill.currentLevel}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right font-mono-tabular text-xs text-slate-600">
                      {skill.targetLevel}%
                    </td>
                    <td className="py-4 px-4">
                      {skill.verified ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      ) : gap > 0 ? (
                        <span className="text-xs font-medium text-amber-700 tabular-nums">
                          {gap}% Gap Remaining
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-slate-600">
                          Ready for Check
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => startDiagnosticQuiz(skill)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50/60 hover:bg-blue-100/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        Verify Skill
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Diagnostic Skill Verification Panel */}
      {activeQuizSkill && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-medium text-blue-600">
                Applied Diagnostic Check
              </p>
              <h2 className="text-lg font-semibold text-slate-900">
                Verify {activeQuizSkill.name} for {state.profile.northStarRole}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveQuizSkill(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>

          {quizLoading && (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              Generating applied diagnostic scenarios...
            </div>
          )}

          {quizError && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {quizError}
            </div>
          )}

          {quizData && (
            <div className="space-y-6">
              {quizData.questions.map((q, qIdx) => (
                <div key={qIdx} className="space-y-3">
                  <p className="text-sm font-semibold text-slate-900">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {q.options.map((opt, oIdx) => {
                      const isSelected = selectedAnswers[qIdx] === oIdx;
                      const isCorrect = q.correctIndex === oIdx;
                      let stateClass =
                        "border-slate-200 hover:border-slate-300 bg-white text-slate-700";

                      if (quizSubmitted) {
                        if (isCorrect) {
                          stateClass =
                            "border-emerald-500 bg-emerald-50/70 text-emerald-900";
                        } else if (isSelected && !isCorrect) {
                          stateClass =
                            "border-red-400 bg-red-50/70 text-red-900";
                        }
                      } else if (isSelected) {
                        stateClass =
                          "border-blue-600 bg-blue-50/50 text-blue-900";
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [qIdx]: oIdx,
                            }))
                          }
                          className={`text-left px-4 py-2.5 text-sm border rounded-lg transition-colors ${stateClass}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-lg">
                      {q.explanation}
                    </p>
                  )}
                </div>
              ))}

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                {quizSubmitted ? (
                  <p className="text-sm font-medium text-slate-800 tabular-nums">
                    Score:{" "}
                    {
                      quizData.questions.filter(
                        (q, i) => selectedAnswers[i] === q.correctIndex
                      ).length
                    }{" "}
                    / {quizData.questions.length} ·{" "}
                    {quizData.questions.filter(
                      (q, i) => selectedAnswers[i] === q.correctIndex
                    ).length >= 2
                      ? "Skill Verified and proficiency updated!"
                      : "Review explanations and retake when ready."}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Pass 2 of 3 questions to verify this skill across CareerOS.
                  </p>
                )}

                {!quizSubmitted && (
                  <button
                    type="button"
                    onClick={handleSubmitQuiz}
                    disabled={
                      Object.keys(selectedAnswers).length <
                      quizData.questions.length
                    }
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
                  >
                    Submit Diagnostic
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
