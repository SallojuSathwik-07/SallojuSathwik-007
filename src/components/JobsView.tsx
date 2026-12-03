import React, { useState } from "react";
import { Briefcase, Loader2, MessageSquare, Plus, Send } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import {
  careerApi,
  InterviewEvalResponse,
  InterviewQuestionResponse,
} from "../services/careerApi";
import { JobApplicationStage, JobOpportunity } from "../types/career";

export function JobsView() {
  const { state, updateJobStage, addJob } = useCareer();
  const [stageFilter, setStageFilter] = useState<string>("all");

  const [interviewJob, setInterviewJob] = useState<JobOpportunity | null>(null);
  const [questionData, setQuestionData] =
    useState<InterviewQuestionResponse | null>(null);
  const [candidateAnswer, setCandidateAnswer] = useState("");
  const [evalData, setEvalData] = useState<InterviewEvalResponse | null>(null);
  const [isLoadingQ, setIsLoadingQ] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showAddJob, setShowAddJob] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("San Francisco, CA");
  const [reqSkillsInput, setReqSkillsInput] = useState(
    "TypeScript, System Design"
  );

  const filteredJobs = state.jobs.filter(
    (j) => stageFilter === "all" || j.stage === stageFilter
  );

  const computeSkillMatch = (requiredSkills: string[]) => {
    const matched: string[] = [];
    const missing: string[] = [];

    requiredSkills.forEach((req) => {
      const found = state.skills.find(
        (s) =>
          s.name.toLowerCase() === req.toLowerCase() &&
          s.currentLevel >= 70
      );
      if (found) matched.push(req);
      else missing.push(req);
    });

    return { matched, missing };
  };

  const startMockInterview = async (job: JobOpportunity) => {
    setInterviewJob(job);
    setQuestionData(null);
    setCandidateAnswer("");
    setEvalData(null);
    setError(null);
    setIsLoadingQ(true);

    try {
      const res = await careerApi.generateInterviewQuestion({
        job,
        studentProfile: state.profile,
        projects: state.projects.map((p) => ({
          title: p.title,
          summary: p.resumeBullet,
        })),
      });
      setQuestionData(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to generate interview question."
      );
    } finally {
      setIsLoadingQ(false);
    }
  };

  const handleEvaluateAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewJob || !questionData || !candidateAnswer.trim()) return;
    setIsEvaluating(true);
    setError(null);
    try {
      const res = await careerApi.evaluateInterviewAnswer({
        job: interviewJob,
        question: questionData.question,
        candidateAnswer,
      });
      setEvalData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to evaluate response."
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    addJob({
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || "Remote",
      type: "Internship",
      compensation: "Competitive",
      deadline: "2027-03-10",
      requiredSkills: reqSkillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      preferredProjectType: "Production-grade web or systems build",
      stage: "saved",
      notes: "Added from Internships & Jobs tracker.",
    });
    setCompany("");
    setRole("");
    setShowAddJob(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            07. Internships & Jobs · How do I get selected?
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Selection Pipeline & AI Interview Coach
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Every target role checks real readiness against your verified skills and shipped portfolio builds, paired with role-specific interview preparation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(["all", "saved", "applied", "interviewing", "offer"] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStageFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                    stageFilter === st
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowAddJob(!showAddJob)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Role
          </button>
        </div>
      </div>

      {showAddJob && (
        <form
          onSubmit={handleCreateJob}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Company</span>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g., Stripe"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              required
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Role Title</span>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Software Engineering Intern"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              required
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              Required Skills (comma-separated)
            </span>
            <input
              type="text"
              value={reqSkillsInput}
              onChange={(e) => setReqSkillsInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </label>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            Add to Pipeline
          </button>
        </form>
      )}

      {/* Roles Pipeline Table */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {filteredJobs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No applications in this stage yet.
          </div>
        ) : (
          filteredJobs.map((job) => {
            const { matched, missing } = computeSkillMatch(job.requiredSkills);
            return (
              <div
                key={job.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-50/50 transition-colors"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">
                      {job.company}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{job.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{job.compensation}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">Due {job.deadline}</span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{job.role}</h2>

                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800 tabular-nums">
                      {matched.length}/{job.requiredSkills.length} skills ready
                    </span>{" "}
                    {matched.length > 0 && `— Verified: ${matched.join(", ")}`}
                    {missing.length > 0 && (
                      <span className="text-amber-700">
                        {" "}
                        · Needs prep: {missing.join(", ")}
                      </span>
                    )}
                  </p>

                  <p className="text-xs text-slate-500">{job.notes}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <select
                    value={job.stage}
                    onChange={(e) =>
                      updateJobStage(
                        job.id,
                        e.target.value as JobApplicationStage
                      )
                    }
                    aria-label={`Application stage for ${job.company}`}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                  >
                    <option value="saved">Saved</option>
                    <option value="applied">Applied</option>
                    <option value="interviewing">Interviewing</option>
                    <option value="offer">Offer</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => startMockInterview(job)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Practice Interview
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Interactive Mock Interview Coach */}
      {interviewJob && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <Briefcase className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-xs font-medium text-blue-600">
                  AI Selection Coach
                </p>
                <h2 className="text-lg font-semibold text-slate-900">
                  {interviewJob.company} — {interviewJob.role}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setInterviewJob(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Close Session
            </button>
          </div>

          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          {isLoadingQ && (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              Preparing role-specific interview prompt from your portfolio...
            </div>
          )}

          {questionData && (
            <div className="space-y-5">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
                <p className="text-xs font-medium text-blue-600">
                  {questionData.questionType}
                </p>
                <p className="text-base font-semibold text-slate-900 leading-relaxed">
                  {questionData.question}
                </p>
                <p className="text-xs text-slate-500">
                  Signal evaluated: {questionData.whatInterviewerLooksFor}
                </p>
              </div>

              <form onSubmit={handleEvaluateAnswer} className="space-y-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-slate-700">
                    Your Response (Reference concrete trade-offs, architecture, or metrics)
                  </span>
                  <textarea
                    rows={4}
                    value={candidateAnswer}
                    onChange={(e) => setCandidateAnswer(e.target.value)}
                    placeholder="Walk through your engineering decision, bottlenecks, and measured result..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                    required
                  />
                </label>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => startMockInterview(interviewJob)}
                    className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    New Question
                  </button>
                  <button
                    type="submit"
                    disabled={isEvaluating || !candidateAnswer.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60"
                  >
                    {isEvaluating ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        Submit for Feedback
                      </>
                    )}
                  </button>
                </div>
              </form>

              {evalData && (
                <div className="pt-4 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-slate-900">
                      Assessment: {evalData.verdict}
                    </p>
                    <div>
                      <p className="text-xs font-semibold text-emerald-700 mb-1">
                        What Worked
                      </p>
                      <ul className="space-y-1 text-xs text-slate-700">
                        {evalData.strengths.map((s, i) => (
                          <li key={i}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-amber-700 mb-1">
                        Sharpen Next Time
                      </p>
                      <ul className="space-y-1 text-xs text-slate-700">
                        {evalData.improvements.map((imp, i) => (
                          <li key={i}>• {imp}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-700 mb-1">
                        Stronger Framing Example
                      </p>
                      <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                        {evalData.strongerSampleAnswer}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-700">
                        Likely Follow-up
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {evalData.followUpQuestion}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
