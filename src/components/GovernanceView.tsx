import React, { useState } from "react";
import {
  Calendar,
  Download,
  GitBranch,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi } from "../services/careerApi";
import { CollaboratorRole } from "../types/career";

export function GovernanceView() {
  const {
    state,
    addProject,
    updateIntegration,
    addCollaborator,
    toggleCollaboratorPermission,
    removeCollaborator,
    updateSafetyPolicy,
    appendAuditLog,
  } = useCareer();

  const [githubUser, setGithubUser] = useState(
    state.integrations.find((i) => i.id === "int-github")?.accountHandle ||
      "octocat"
  );
  const [ghRepos, setGhRepos] = useState<
    Array<{
      id: number;
      name: string;
      description: string;
      htmlUrl: string;
      homepage: string;
      language: string;
      stars: number;
      updatedAt: string;
    }>
  >([]);
  const [isSyncingGh, setIsSyncingGh] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);
  const [importedIds, setImportedIds] = useState<Record<number, boolean>>({});

  // Collaborator Invite Form
  const [colName, setColName] = useState("");
  const [colEmail, setColEmail] = useState("");
  const [colRole, setColRole] = useState<CollaboratorRole>("Career Advisor");

  // Allowed Domains Input
  const [newDomain, setNewDomain] = useState("");

  const handleSyncGithub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubUser.trim()) return;
    setIsSyncingGh(true);
    setGhError(null);
    try {
      const res = await careerApi.fetchGithubRepos(githubUser.trim());
      setGhRepos(res.repos);
      updateIntegration("int-github", {
        connected: true,
        accountHandle: res.username,
        lastSyncedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    } catch (err) {
      setGhError(
        err instanceof Error ? err.message : "Failed to fetch GitHub repos."
      );
    } finally {
      setIsSyncingGh(false);
    }
  };

  const handleImportRepoToShowcase = (repo: (typeof ghRepos)[number]) => {
    addProject({
      title: repo.name,
      tagline: repo.description,
      problemStatement: `Imported from GitHub (${githubUser}) — ${repo.description}`,
      status: "shipped",
      architectureStack: [repo.language, "GitHub"],
      targetSkills: [repo.language],
      buildSteps: [
        "Synced repository metadata from GitHub",
        "Verify architecture notes and resume impact bullet",
      ],
      completedSteps: [0],
      resumeBullet: `Built and published ${repo.name} (${repo.language}): ${repo.description}`,
      repoUrl: repo.htmlUrl,
      demoUrl: repo.homepage,
      featuredOnResume: true,
    });
    setImportedIds((prev) => ({ ...prev, [repo.id]: true }));
    appendAuditLog({
      actor: `${state.profile.name} (GitHub Sync)`,
      action: `Imported repository "${repo.name}" into Build & Showcase`,
      target: repo.htmlUrl,
      outcome: "Allowed",
    });
  };

  const handleDownloadIcs = () => {
    const events = [
      ...state.opportunities
        .filter((o) => o.status !== "exploring")
        .map((o) => ({
          uid: o.id,
          summary: `${o.title} (${o.type})`,
          date: o.deadline.replace(/-/g, ""),
          desc: o.description,
        })),
      ...state.jobs.map((j) => ({
        uid: j.id,
        summary: `${j.company} — ${j.role}`,
        date: j.deadline.replace(/-/g, ""),
        desc: `Stage: ${j.stage}`,
      })),
    ];

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//CareerOS//Student Deadlines//EN",
      ...events.flatMap((ev) => [
        "BEGIN:VEVENT",
        `UID:${ev.uid}@careeros.local`,
        `DTSTART;VALUE=DATE:${ev.date}`,
        `SUMMARY:${ev.summary}`,
        `DESCRIPTION:${ev.desc}`,
        "END:VEVENT",
      ]),
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "careeros_deadlines.ics";
    a.click();
    URL.revokeObjectURL(url);

    updateIntegration("int-calendar", {
      lastSyncedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    });
  };

  const handleInviteCollaborator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim() || !colEmail.trim()) return;
    addCollaborator({
      name: colName.trim(),
      email: colEmail.trim(),
      role: colRole,
    });
    setColName("");
    setColEmail("");
  };

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, "");
    if (!cleaned || state.safetyPolicy.allowedDomains.includes(cleaned)) return;
    updateSafetyPolicy({
      allowedDomains: [...state.safetyPolicy.allowedDomains, cleaned],
    });
    setNewDomain("");
  };

  return (
    <div className="space-y-10">
      <div className="border-b border-slate-200 pb-6 space-y-1">
        <p className="text-xs font-medium text-blue-600">
          10. Integrations & Governance · Connectors, Team Collaboration & Safety
        </p>
        <h1 className="text-2xl font-bold text-slate-900">
          Cross-App Integrations, Permissions & Safety Controls
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Connect external developer tools, manage advisor and peer reviewer access controls, configure domain/approval guardrails, and audit every autonomous action.
        </p>
      </div>

      {/* Cross-Application Integrations */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Cross-Application Integrations
            </h2>
            <p className="text-xs text-slate-500">
              Sync real GitHub repositories into Build & Showcase or export calendar feeds.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadIcs}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            Export Deadlines (.ics)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.integrations.map((connector) => (
            <div
              key={connector.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{connector.category}</span>
                  <span
                    className={`font-medium ${
                      connector.connected ? "text-emerald-700" : "text-slate-500"
                    }`}
                  >
                    {connector.connected ? "Connected" : "Disconnected"}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {connector.name}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {connector.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-500 font-mono-tabular truncate">
                  {connector.accountHandle} · Synced {connector.lastSyncedAt}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateIntegration(connector.id, {
                      connected: !connector.connected,
                    })
                  }
                  className="px-3 py-1.5 font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/70 rounded-md whitespace-nowrap shrink-0"
                >
                  {connector.connected ? "Disconnect" : "Connect"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Live GitHub Repo Sync Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <form
            onSubmit={handleSyncGithub}
            className="flex flex-col sm:flex-row sm:items-end gap-3"
          >
            <label className="flex-1 space-y-1 block">
              <span className="text-xs font-medium text-slate-700">
                Live GitHub Public Repository Importer
              </span>
              <input
                type="text"
                value={githubUser}
                onChange={(e) => setGithubUser(e.target.value)}
                placeholder="GitHub username (e.g., vercel, torvalds, or your handle)"
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg"
                required
              />
            </label>
            <button
              type="submit"
              disabled={isSyncingGh}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isSyncingGh ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <GitBranch className="w-4 h-4" />
                  Fetch Repositories
                </>
              )}
            </button>
          </form>

          {ghError && (
            <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {ghError}
            </div>
          )}

          {ghRepos.length > 0 && (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {ghRepos.map((repo) => (
                <div
                  key={repo.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {repo.name}{" "}
                      <span className="text-xs font-normal text-slate-500">
                        · {repo.language} · {repo.stars} stars · Updated{" "}
                        {repo.updatedAt}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 truncate">
                      {repo.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={importedIds[repo.id]}
                    onClick={() => handleImportRepoToShowcase(repo)}
                    className="px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50/70 hover:bg-blue-100 rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {importedIds[repo.id]
                      ? "Imported to Showcase"
                      : "Import to Showcase"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Safety Controls & Policy Guardrails */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
          <ShieldCheck className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Agent Safety Controls & Policy Guardrails
            </h2>
            <p className="text-xs text-slate-500">
              Enforced automatically by the Workflow Runner before executing web requests or CareerOS mutations.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={state.safetyPolicy.requireApprovalForStateWrites}
                onChange={(e) =>
                  updateSafetyPolicy({
                    requireApprovalForStateWrites: e.target.checked,
                  })
                }
                className="mt-1 accent-blue-600"
              />
              <div>
                <p className="font-medium text-slate-900">
                  Require Human Approval for CareerOS State Writes
                </p>
                <p className="text-xs text-slate-500">
                  Pauses automated workflows before modifying your Roadmap or Resume Headline.
                </p>
              </div>
            </label>

            <label className="flex items-start gap-3 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={state.safetyPolicy.allowLiveWebGrounding}
                onChange={(e) =>
                  updateSafetyPolicy({
                    allowLiveWebGrounding: e.target.checked,
                  })
                }
                className="mt-1 accent-blue-600"
              />
              <div>
                <p className="font-medium text-slate-900">
                  Allow Live Web Search & URL Grounding
                </p>
                <p className="text-xs text-slate-500">
                  Permits workflows to query public engineering docs and cite external URLs.
                </p>
              </div>
            </label>

            <label className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 text-sm">
              <span className="font-medium text-slate-900">
                Max Autonomous Steps Per Run
              </span>
              <input
                type="number"
                min={1}
                max={12}
                value={state.safetyPolicy.maxStepsPerExecution}
                onChange={(e) =>
                  updateSafetyPolicy({
                    maxStepsPerExecution: Math.max(1, Number(e.target.value)),
                  })
                }
                className="w-20 px-2.5 py-1.5 text-sm font-mono-tabular border border-slate-200 rounded-lg text-right"
              />
            </label>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-slate-700">
              Allowed External Domains for Web & Browser Steps
            </p>
            <div className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200 flex flex-wrap gap-x-3 gap-y-1.5">
              {state.safetyPolicy.allowedDomains.map((dom) => (
                <span key={dom} className="inline-flex items-center gap-1 font-mono-tabular">
                  {dom}
                  <button
                    type="button"
                    onClick={() =>
                      updateSafetyPolicy({
                        allowedDomains: state.safetyPolicy.allowedDomains.filter(
                          (d) => d !== dom
                        ),
                      })
                    }
                    className="text-slate-400 hover:text-red-600"
                    aria-label={`Remove ${dom}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <form onSubmit={handleAddDomain} className="flex items-center gap-2">
              <input
                type="text"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                placeholder="Add domain (e.g., stripe.com)"
                className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
              <button
                type="submit"
                className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
              >
                Allow Domain
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Team Collaboration & RBAC Permissions */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Team Collaboration & Role Permissions
              </h2>
              <p className="text-xs text-slate-500">
                Grant advisors, mentors, and peer reviewers scoped workspace access.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleInviteCollaborator}
          className="px-6 py-4 bg-slate-50 border-b border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Name</span>
            <input
              type="text"
              value={colName}
              onChange={(e) => setColName(e.target.value)}
              placeholder="Prof. Jordan Lee"
              className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
              required
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Email</span>
            <input
              type="email"
              value={colEmail}
              onChange={(e) => setColEmail(e.target.value)}
              placeholder="jlee@university.edu"
              className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
              required
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Role</span>
            <select
              value={colRole}
              onChange={(e) => setColRole(e.target.value as CollaboratorRole)}
              className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="Career Advisor">Career Advisor</option>
              <option value="Peer Reviewer">Peer Reviewer</option>
              <option value="Recruiter View">Recruiter View</option>
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Invite Collaborator
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/70">
                <th className="py-3 px-6">Member</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3 text-center">View Roadmap</th>
                <th className="py-3 px-3 text-center">Comment Identity</th>
                <th className="py-3 px-3 text-center">Approve Workflows</th>
                <th className="py-3 px-3 text-center">Export Data</th>
                <th className="py-3 px-6 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {state.collaborators.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-6">
                    <p className="font-semibold text-slate-900">{member.name}</p>
                    <p className="text-slate-500">{member.email}</p>
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-700">
                    {member.role}
                  </td>
                  {(
                    [
                      "viewRoadmap",
                      "commentIdentity",
                      "approveWorkflows",
                      "exportData",
                    ] as const
                  ).map((perm) => (
                    <td key={perm} className="py-3.5 px-3 text-center">
                      <input
                        type="checkbox"
                        disabled={member.role === "Owner"}
                        checked={member.permissions[perm]}
                        onChange={() =>
                          toggleCollaboratorPermission(member.id, perm)
                        }
                        className="accent-blue-600"
                        aria-label={`${member.name} ${perm}`}
                      />
                    </td>
                  ))}
                  <td className="py-3.5 px-6 text-right">
                    {member.role === "Owner" ? (
                      <span className="text-slate-400">Primary</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => removeCollaborator(member.id)}
                        className="p-1 text-slate-400 hover:text-red-600"
                        aria-label={`Remove ${member.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Governance Audit Log */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Governance & Execution Audit Log
            </h2>
            <p className="text-xs text-slate-500">
              Immutable record of workflow triggers, policy checks, approvals, and connector updates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const json = JSON.stringify(state.auditLogs, null, 2);
              const blob = new Blob([json], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "careeros_audit_log.json";
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            Export Log
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50/70">
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-3">Actor</th>
                <th className="py-3 px-3">Action</th>
                <th className="py-3 px-3">Target</th>
                <th className="py-3 px-6 text-right">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {state.auditLogs.slice(0, 15).map((entry) => (
                <tr key={entry.id}>
                  <td className="py-3 px-6 font-mono-tabular text-slate-500 whitespace-nowrap">
                    {entry.timestamp}
                  </td>
                  <td className="py-3 px-3 text-slate-700">{entry.actor}</td>
                  <td className="py-3 px-3 font-medium text-slate-900">
                    {entry.action}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{entry.target}</td>
                  <td
                    className={`py-3 px-6 text-right font-medium ${
                      entry.outcome === "Approved" || entry.outcome === "Allowed"
                        ? "text-emerald-700"
                        : "text-red-700"
                    }`}
                  >
                    {entry.outcome}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
