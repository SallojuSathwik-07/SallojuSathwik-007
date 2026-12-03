import React, { useState } from "react";
import { Calendar, Loader2, Sparkles, Plus } from "lucide-react";
import { useCareer } from "../context/CareerContext";
import { careerApi, OpportunityPitchResponse } from "../services/careerApi";
import { OpportunityItem } from "../types/career";

export function OpportunitiesView() {
  const { state, updateOpportunityStatus, addOpportunity } = useCareer();
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [selectedOpp, setSelectedOpp] = useState<OpportunityItem | null>(null);
  const [pitchData, setPitchData] = useState<OpportunityPitchResponse | null>(
    null
  );
  const [isLoadingPitch, setIsLoadingPitch] = useState(false);
  const [pitchError, setPitchError] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [oppType, setOppType] =
    useState<OpportunityItem["type"]>("Hackathon");
  const [deadline, setDeadline] = useState("2027-03-15");
  const [description, setDescription] = useState("");

  const types = ["All", "Hackathon", "Open Source", "Fellowship", "Competition"];

  const filtered = state.opportunities.filter(
    (o) => typeFilter === "All" || o.type === typeFilter
  );

  const handleGeneratePitch = async (opp: OpportunityItem) => {
    setSelectedOpp(opp);
    setPitchData(null);
    setPitchError(null);
    setIsLoadingPitch(true);
    try {
      const res = await careerApi.generateOpportunityPitch({
        opportunity: opp,
        studentProfile: state.profile,
        shippedProjects: state.projects.map((p) => ({
          title: p.title,
          resumeBullet: p.resumeBullet,
        })),
        skills: state.skills.map((s) => s.name),
      });
      setPitchData(res);
    } catch (err) {
      setPitchError(
        err instanceof Error
          ? err.message
          : "Unable to generate pitch strategy."
      );
    } finally {
      setIsLoadingPitch(false);
    }
  };

  const handleCreateOpp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addOpportunity({
      title: title.trim(),
      organizer: organizer.trim() || "Community / Partner",
      type: oppType,
      deadline,
      format: "Hybrid / Remote",
      description:
        description.trim() ||
        "Student-added program matched to active career roadmap.",
      matchedSkills: state.skills.slice(0, 2).map((s) => s.name),
      prizeOrOutcome: "Portfolio proof & peer network",
      status: "saved",
    });
    setTitle("");
    setOrganizer("");
    setDescription("");
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            05. Opportunities · Where can I participate?
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Hackathons, Fellowships & Open Source Radar
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Participate in high-leverage programs matched to your active skills. Saved and registered deadlines sync automatically to your CareerOS calendar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {types.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === t
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Program
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreateOpp}
          className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., TreeHacks 2027"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              required
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Organizer</span>
            <input
              type="text"
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder="Stanford ACM"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </label>
          <label className="space-y-1 block">
            <span className="text-xs font-medium text-slate-700">Type & Deadline</span>
            <div className="flex gap-2">
              <select
                value={oppType}
                onChange={(e) =>
                  setOppType(e.target.value as OpportunityItem["type"])
                }
                className="px-2.5 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Hackathon">Hackathon</option>
                <option value="Open Source">Open Source</option>
                <option value="Fellowship">Fellowship</option>
                <option value="Competition">Competition</option>
              </select>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="flex-1 px-2.5 py-2 text-sm font-mono-tabular border border-slate-200 rounded-lg"
              />
            </div>
          </label>
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            Save Program
          </button>
        </form>
      )}

      {/* Opportunities Table / List */}
      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {filtered.map((opp) => (
          <div
            key={opp.id}
            className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-slate-50/50 transition-colors"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-blue-600">{opp.type}</span>
                <span aria-hidden="true">·</span>
                <span>{opp.organizer}</span>
                <span aria-hidden="true">·</span>
                <span>{opp.format}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-700">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Due {opp.deadline}
                </span>
              </div>

              <h2 className="text-lg font-bold text-slate-900">{opp.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {opp.description}
              </p>

              <p className="text-xs text-slate-500">
                Aligned Skills: {opp.matchedSkills.join(" · ")} — Outcome:{" "}
                {opp.prizeOrOutcome}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <select
                value={opp.status}
                onChange={(e) =>
                  updateOpportunityStatus(
                    opp.id,
                    e.target.value as OpportunityItem["status"]
                  )
                }
                aria-label={`Status for ${opp.title}`}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              >
                <option value="exploring">Exploring</option>
                <option value="saved">Saved</option>
                <option value="registered">Registered</option>
              </select>

              <button
                type="button"
                onClick={() => handleGeneratePitch(opp)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI Pitch & Angle
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* AI Opportunity Pitch Panel */}
      {selectedOpp && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs font-medium text-blue-600">
                Tailored Application & Build Strategy
              </p>
              <h2 className="text-lg font-semibold text-slate-900">
                {selectedOpp.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOpp(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>

          {isLoadingPitch && (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-slate-600">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              Drafting personalized pitch using your shipped projects...
            </div>
          )}

          {pitchError && (
            <div className="p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {pitchError}
            </div>
          )}

          {pitchData && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-1">
                    Recommended Team Positioning
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {pitchData.idealTeamRole}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-1">
                    Personalized Pitch Paragraph
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200">
                    {pitchData.tailoredPitch}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-700 mb-1.5">
                    High-Signal Submission Angles
                  </p>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {pitchData.submissionAngles.map((angle, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-mono-tabular text-xs text-blue-600 mt-0.5">
                          0{idx + 1}.
                        </span>
                        <span>{angle}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-1.5">
                    Pre-Submission Checklist
                  </p>
                  <ul className="space-y-1 text-xs text-slate-600">
                    {pitchData.preparationChecklist.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
