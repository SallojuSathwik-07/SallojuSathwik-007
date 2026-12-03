import { useState } from "react";
import { Sparkles, Printer, Copy, Check, Loader2, User } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi, PolishIdentityResponse } from "../services/careerApi";

export function IdentityView() {
  const { state, updateProfile, updateProject } = useCareer();
  const [isPolishing, setIsPolishing] = useState(false);
  const [polishData, setPolishData] = useState<PolishIdentityResponse | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const featuredProjects = state.projects.filter((p) => p.featuredOnResume);

  const handlePolish = async () => {
    setIsPolishing(true);
    setError(null);
    try {
      const res = await careerApi.polishIdentity({
        northStarRole: state.profile.northStarRole,
        currentHeadline: state.profile.headline,
        currentBio: state.profile.bio,
        projects: featuredProjects.map((p) => ({
          id: p.id,
          title: p.title,
          resumeBullet: p.resumeBullet,
        })),
        skills: state.skills.map((s) => s.name),
      });
      setPolishData(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to polish professional identity."
      );
    } finally {
      setIsPolishing(false);
    }
  };

  const handleApplyAllPolish = () => {
    if (!polishData) return;
    updateProfile({
      headline: polishData.polishedHeadline,
      bio: polishData.polishedBio,
    });
    polishData.polishedProjects.forEach((pp) => {
      updateProject(pp.projectId, { resumeBullet: pp.polishedBullet });
    });
    setPolishData(null);
  };

  const handleCopyMarkdown = async () => {
    const md = `# ${state.profile.name}
**${state.profile.headline}**
${state.profile.location} | ${state.profile.email} | ${state.profile.githubUrl} | ${state.profile.linkedinUrl}

## Summary
${state.profile.bio}

## Education
**${state.profile.university}** — ${state.profile.major} (${state.profile.year})

## Technical Skills
${state.skills.map((s) => `${s.name}${s.verified ? " (Verified)" : ""}`).join(" · ")}

## Selected Engineering Projects
${featuredProjects
  .map((p) => `### ${p.title}\n- ${p.resumeBullet}\n- Stack: ${p.architectureStack.join(", ")}`)
  .join("\n\n")}
`;
    await navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            06. Professional Identity · How do I present myself?
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Live Resume & Portfolio Identity Studio
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Automatically assembled from your verified skills, shipped projects, and registered programs—tailored for {state.profile.northStarRole}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied Markdown
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Markdown
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF
          </button>

          <button
            type="button"
            onClick={handlePolish}
            disabled={isPolishing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {isPolishing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Polishing Copy...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                AI Recruiter Polish
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="no-print p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* AI Polish Preview Banner */}
      {polishData && (
        <section className="no-print bg-white border border-blue-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-medium text-blue-600">
                AI Recruiter Calibration Ready
              </p>
              <h2 className="text-base font-semibold text-slate-900">
                Proposed Framing for {state.profile.northStarRole}
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPolishData(null)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleApplyAllPolish}
                className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
              >
                Apply Polished Identity
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Elevated Headline
                </p>
                <p className="text-slate-900 mt-1">
                  {polishData.polishedHeadline}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Executive Summary
                </p>
                <p className="text-slate-700 mt-1 leading-relaxed">
                  {polishData.polishedBio}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-700">
                Upgraded Project Bullets & Critique
              </p>
              <ul className="space-y-2 text-xs text-slate-700">
                {polishData.polishedProjects.map((pp) => (
                  <li key={pp.projectId}>
                    <span className="font-semibold text-slate-900">
                      {pp.title}:
                    </span>{" "}
                    {pp.polishedBullet}
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-700 mb-1">
                  Recruiter Recommendations
                </p>
                <ul className="space-y-1 text-xs text-slate-600">
                  {polishData.recruiterNotes.map((note, idx) => (
                    <li key={idx}>• {note}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Two-Column Identity Editor + Live Resume Sheet */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Editor Controls */}
        <section className="no-print xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Profile & Positioning Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-xs font-medium text-slate-700">Full Name</span>
              <input
                type="text"
                value={state.profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-medium text-slate-700">University</span>
              <input
                type="text"
                value={state.profile.university}
                onChange={(e) => updateProfile({ university: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              Professional Headline
            </span>
            <input
              type="text"
              value={state.profile.headline}
              onChange={(e) => updateProfile({ headline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">
              About / Summary Bio
            </span>
            <textarea
              rows={4}
              value={state.profile.bio}
              onChange={(e) => updateProfile({ bio: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 block">
              <span className="text-xs font-medium text-slate-700">GitHub</span>
              <input
                type="text"
                value={state.profile.githubUrl}
                onChange={(e) => updateProfile({ githubUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-medium text-slate-700">LinkedIn</span>
              <input
                type="text"
                value={state.profile.linkedinUrl}
                onChange={(e) => updateProfile({ linkedinUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </label>
          </div>
        </section>

        {/* Live Printable Resume Sheet */}
        <article className="print-only-surface xl:col-span-7 bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <header className="flex items-start justify-between gap-6 border-b border-slate-200 pb-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-slate-900">
                {state.profile.name}
              </h2>
              <p className="text-sm font-medium text-blue-700">
                {state.profile.headline}
              </p>
              <p className="text-xs text-slate-500">
                {state.profile.location} · {state.profile.email} ·{" "}
                {state.profile.githubUrl} · {state.profile.linkedinUrl}
              </p>
            </div>

            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
              {!avatarError ? (
                <img
                  src={state.profile.avatarUrl}
                  alt={state.profile.name}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <User className="w-6 h-6" />
                </div>
              )}
            </div>
          </header>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-500">Summary</h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              {state.profile.bio}
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-500">Education</h3>
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <p className="font-semibold text-slate-900">
                {state.profile.university} — {state.profile.major}
              </p>
              <span className="text-xs font-mono-tabular text-slate-500">
                {state.profile.year}
              </span>
            </div>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-xs font-semibold text-slate-500">
              Verified & Active Technical Skills
            </h3>
            <p className="text-sm text-slate-800 leading-relaxed">
              {state.skills
                .map((s) => (s.verified ? `${s.name} (Verified)` : s.name))
                .join(" · ")}
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-500">
              Engineering Proof of Work
            </h3>
            {featuredProjects.length === 0 ? (
              <p className="text-xs text-slate-500">
                Toggle "Add to Resume" on any project in Build & Showcase to feature it here.
              </p>
            ) : (
              <div className="space-y-4">
                {featuredProjects.map((proj) => (
                  <div key={proj.id} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="text-sm font-semibold text-slate-900">
                        {proj.title}
                      </p>
                      <span className="text-xs text-slate-500">
                        {proj.architectureStack.join(" · ")}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {proj.resumeBullet}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {state.opportunities.some((o) => o.status === "registered") && (
            <section className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500">
                Programs & Competitions
              </h3>
              {state.opportunities
                .filter((o) => o.status === "registered")
                .map((opp) => (
                  <div
                    key={opp.id}
                    className="flex items-baseline justify-between gap-4 text-sm"
                  >
                    <p className="text-slate-800">
                      <span className="font-medium">{opp.title}</span> —{" "}
                      {opp.organizer}
                    </p>
                    <span className="text-xs font-mono-tabular text-slate-500">
                      {opp.deadline}
                    </span>
                  </div>
                ))}
            </section>
          )}
        </article>
      </div>
    </div>
  );
}
