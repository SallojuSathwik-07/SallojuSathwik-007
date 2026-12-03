import { ArrowRight, Compass, CheckCircle2, Layers, Briefcase, Sparkles } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { ModuleId } from "../types/career";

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
    {
      num: "09",
      id: "workflows",
      title: "Workflows & Tasks",
      question: "Automate & execute.",
      summary: `${state.workflows.filter((w) => w.enabled).length} automations · ${computedMetrics.pendingApprovalsCount} pending approvals · ${state.artifacts.length} artifacts`,
    },
    {
      num: "10",
      id: "governance",
      title: "Integrations & Governance",
      question: "Connect & govern.",
      summary: `${state.integrations.filter((i) => i.connected).length} connectors · ${state.collaborators.length} collaborators · ${state.auditLogs.length} audit logs`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Focal Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Active North Star · {state.profile.northStarDomain} · {state.profile.targetTimeline}
          </p>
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
            Recalibrate Direction
          </button>
          <button
            type="button"
            onClick={() => setIsAgentDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            Ask Career Agent
          </button>
        </div>
      </section>

      {/* 4-Column Computed KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Roadmap Execution</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.roadmapPct}%
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {computedMetrics.completedMilestones} of {computedMetrics.totalMilestones} milestones done
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Skill Readiness</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.avgSkillReadinessPct}%
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {computedMetrics.verifiedSkillsCount} of {computedMetrics.totalSkillsCount} skills verified
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Proof of Work</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.shippedProjectsCount} / {state.projects.length}
          </p>
          <p className="text-xs text-slate-500">
            Shipped builds synced to Resume
          </p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Selection Pipeline</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {computedMetrics.activeApplicationsCount}
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {computedMetrics.activeOpportunitiesCount} tracked programs & hackathons
          </p>
        </div>
      </section>

      {/* Two-Column Action Focus: Next Milestones & Upcoming Deadlines */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Immediate Next Steps
              </h2>
              <p className="text-xs text-slate-500">
                Prioritized from your active roadmap and open skill gaps
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule("roadmap")}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Open Roadmap <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-slate-200 flex-1">
            {nextMilestones.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">
                All current roadmap milestones are complete. Recalibrate your roadmap for the next tier.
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
                      {ms.phaseTitle} · Linked skill: {ms.linkedSkill} · Deliverable: {ms.deliverable}
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular text-slate-500 whitespace-nowrap shrink-0">
                    {ms.estimatedHours}h
                  </span>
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
                Synced across Opportunities and Internships
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule("jobs")}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Pipeline <ArrowRight className="w-3.5 h-3.5" />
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

      {/* Connected 8 Building Blocks Directory */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Connected Career Operating System
            </h2>
            <p className="text-sm text-slate-500">
              Every module reads from and updates your shared student profile.
            </p>
          </div>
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
