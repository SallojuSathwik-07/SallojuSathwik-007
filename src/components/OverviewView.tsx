import { ArrowRight, Compass, CheckCircle2, Layers, Briefcase, Sparkles, HelpCircle } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { ModuleId } from "../types/career";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export function OverviewView() {
  const { state, setActiveModule, setIsAgentDrawerOpen, computedMetrics } =
    useCareer();

  const nextMilestones = state.roadmapPhases
    .flatMap((p) =>
      p.milestones
        .filter((m) => !m.completed)
        .map((m) => ({ ...m, phaseTitle: p.title, timeframe: p.timeframe }))
    )
    .slice(0, 3);

  const skillGaps = state.skills.filter(
    (s) => s.currentLevel < s.targetLevel
  );

  const upcomingDeadlines = [
    ...state.opportunities
      .filter((o) => o.status !== "exploring")
      .map((o) => ({
        id: o.id,
        title: o.title,
        kind: o.type,
        date: o.deadline,
        targetModule: "opportunities" as ModuleId,
      })),
    ...state.jobs.map((j) => ({
      id: j.id,
      title: `${j.company} — ${j.role}`,
      kind: j.stage,
      date: j.deadline,
      targetModule: "jobs" as ModuleId,
    })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  const blocks: Array<{
    num: string;
    id: ModuleId;
    title: string;
    question: string;
    summary: string;
  }> = [
    {
      num: "01",
      id: "discover",
      title: "Discover",
      question: "Where should I start?",
      summary: `${state.discoveredPaths.length} career trajectories calibrated · Active: ${state.profile.northStarRole}`,
    },
    {
      num: "02",
      id: "roadmap",
      title: "Roadmap",
      question: "What's next?",
      summary: `${computedMetrics.completedMilestones}/${computedMetrics.totalMilestones} milestones completed across 4 phases`,
    },
    {
      num: "03",
      id: "learn",
      title: "Learn & Upskill",
      question: "What should I learn?",
      summary: `${computedMetrics.verifiedSkillsCount}/${computedMetrics.totalSkillsCount} target skills verified · ${skillGaps.length} active gaps`,
    },
    {
      num: "04",
      id: "showcase",
      title: "Build & Showcase",
      question: "What can I create?",
      summary: `${computedMetrics.shippedProjectsCount} shipped · ${state.projects.length} total portfolio builds`,
    },
    {
      num: "05",
      id: "opportunities",
      title: "Opportunities",
      question: "Where can I participate?",
      summary: `${computedMetrics.activeOpportunitiesCount} tracked hackathons, fellowships, and OSS programs`,
    },
    {
      num: "06",
      id: "identity",
      title: "Professional Identity",
      question: "How do I present myself?",
      summary: `${state.projects.filter((p) => p.featuredOnResume).length} featured projects synced to live resume`,
    },
    {
      num: "07",
      id: "jobs",
      title: "Internships & Jobs",
      question: "How do I get selected?",
      summary: `${computedMetrics.activeApplicationsCount} active applications in pipeline · Mock coach ready`,
    },
    {
      num: "08",
      id: "agent",
      title: "AI Career Agent",
      question: "Make everything connected.",
      summary: "Cross-module strategist with live CareerOS state actions",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Primary Start Here Card (Action-First for Beginners) */}
      <section className="bg-blue-600 text-white rounded-2xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-3 max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/50 text-blue-100 text-xs font-semibold">
            <span>Start here</span>
            <span aria-hidden="true">·</span>
            <span>Your Next Best Action</span>
          </div>
          <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
            {nextMilestones[0]?.title || "Complete Milestone 1: Master core concepts"}
          </h2>
          <p className="text-sm lg:text-base text-blue-100 leading-relaxed">
            Why it matters: Taking this single step builds your momentum and gets you closer to your goal without getting overwhelmed.
          </p>
          <p className="text-xs font-mono-tabular text-blue-200">
            Estimated time: {nextMilestones[0]?.estimatedHours || 4} hours
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
          <button
            type="button"
            onClick={() => setActiveModule("roadmap")}
            className="px-5 py-3 text-sm font-bold text-blue-900 bg-white rounded-xl hover:bg-blue-50 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-white whitespace-nowrap"
          >
            Start this step
          </button>
          <button
            type="button"
            onClick={() => setIsAgentDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-white bg-blue-700/80 border border-blue-400/40 rounded-xl hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4" />
            I need help
          </button>
        </div>
      </section>

      {/* Focal Hero Banner with Plain-Language Tooltip for North Star */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              North Star (Your current target career direction):
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
              {state.profile.northStarDomain}
            </span>
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {state.profile.northStarRole}
          </h1>
          <p className="text-sm lg:text-base text-slate-600 leading-relaxed">
            {state.claritySummary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setActiveModule("discover")}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Choose my direction
          </button>
        </div>
      </section>

      {/* 4-Column Computed KPI Strip with Plain-Language Explanations */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500" title="The step-by-step plan that takes you toward your goal.">
            Roadmap (Your plan)
          </p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.roadmapPct}%
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {computedMetrics.completedMilestones} of {computedMetrics.totalMilestones} steps completed
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500" title="How prepared you are for your target role.">
            Skill Readiness (Preparedness)
          </p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.avgSkillReadinessPct}%
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {computedMetrics.verifiedSkillsCount} of {computedMetrics.totalSkillsCount} skills verified
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500" title="Projects that show employers what you can build.">
            Proof of Work (Projects)
          </p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.shippedProjectsCount} / {state.projects.length}
          </p>
          <p className="text-xs text-slate-500">
            Completed builds ready for resume
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500" title="Applications, interviews, and opportunities you are tracking.">
            Selection Pipeline (Applications)
          </p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.activeApplicationsCount}
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {computedMetrics.activeOpportunitiesCount} tracked opportunities
          </p>
        </div>
      </section>

      {/* Visual Analytics & Progress Tracking with Recharts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill Acquisition Progress Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Skill Acquisition Progress
              </h2>
              <p className="text-xs text-slate-500">
                Your current progress across core skills
              </p>
            </div>
            <span className="text-xs font-mono-tabular font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
              {computedMetrics.verifiedSkillsCount} Verified
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={state.skills.map((s) => ({
                  name: s.name.length > 14 ? `${s.name.slice(0, 12)}...` : s.name,
                  fullName: s.name,
                  Current: s.currentLevel,
                  Target: s.targetLevel,
                }))}
                margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                <Bar dataKey="Current" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Target" fill="#93c5fd" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Application Completion & Stage Distribution Chart */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Selection Pipeline
              </h2>
              <p className="text-xs text-slate-500">
                Applications and opportunities you are tracking
              </p>
            </div>
            <span className="text-xs font-mono-tabular font-medium text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              {computedMetrics.activeApplicationsCount} Active
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    {
                      name: "Saved",
                      value: state.jobs.filter((j) => j.stage === "saved").length,
                      color: "#94a3b8",
                    },
                    {
                      name: "Applied",
                      value: state.jobs.filter((j) => j.stage === "applied").length,
                      color: "#3b82f6",
                    },
                    {
                      name: "Interviewing",
                      value: state.jobs.filter((j) => j.stage === "interviewing").length,
                      color: "#8b5cf6",
                    },
                    {
                      name: "Offer",
                      value: state.jobs.filter((j) => j.stage === "offer").length,
                      color: "#10b981",
                    },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) =>
                    percent && percent > 0 ? `${name} (${(percent * 100).toFixed(0)}%)` : ""
                  }
                >
                  {[
                    "#94a3b8",
                    "#3b82f6",
                    "#8b5cf6",
                    "#10b981",
                  ].map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Two-Column Action Focus: Next Milestones & Upcoming Deadlines */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Your Next Steps
              </h2>
              <p className="text-xs text-slate-500">
                Simple actions to complete this week
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule("roadmap")}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Start next milestone <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-200 flex-1">
            {nextMilestones.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">
                All current milestones are complete! You're making fantastic progress.
              </div>
            ) : (
              nextMilestones.map((ms) => (
                <div
                  key={ms.id}
                  className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-900">
                      {ms.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {ms.phaseTitle} · Skill: {ms.linkedSkill} · Deliverable: {ms.deliverable}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule("roadmap")}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shrink-0"
                  >
                    Start this step
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Deadlines
              </h2>
              <p className="text-xs text-slate-500">
                Tracked applications and events
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule("jobs")}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Track an application <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-200 flex-1">
            {upcomingDeadlines.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveModule(item.targetModule)}
                className="w-full text-left px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">
                    {item.kind}
                  </p>
                </div>
                <span className="text-xs font-mono-tabular text-slate-600 whitespace-nowrap shrink-0">
                  {item.date}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Beginner-Friendly Modules Directory */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Explore CareerOS Modules
          </h2>
          <p className="text-sm text-slate-500">
            Guided steps to help you build your profile and find opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {blocks.map((block) => (
            <button
              key={block.id}
              type="button"
              onClick={() => setActiveModule(block.id)}
              className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:bg-slate-50/50 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono-tabular font-medium text-blue-600">
                    {block.num}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {block.title}
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  {block.question}
                </p>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-3 border-t border-slate-100">
                {block.summary}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
