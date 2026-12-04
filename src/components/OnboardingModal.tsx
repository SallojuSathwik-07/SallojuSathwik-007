import React, { useState } from "react";
import { Sparkles, ArrowRight, CheckCircle2, HelpCircle, X } from "lucide-react";
import { useCareer } from "../context/CareerContext";

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const { state, updateProfile, adoptNorthStarPath } = useCareer();
  const [step, setStep] = useState(1);
  const [nameInput, setNameInput] = useState(state.profile.name || "");
  const [goalInput, setGoalInput] = useState(state.profile.northStarRole || "Full-Stack AI Systems Engineer");
  const [notSureYet, setNotSureYet] = useState(false);

  if (!isOpen) return null;

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Welcome Onboarding">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl relative space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
              C
            </div>
            <div>
              <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Welcome to CareerOS</p>
              <h2 className="text-lg font-bold text-slate-900">Step {step} of 5</h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close onboarding"
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        {/* Step Content */}
        <div className="space-y-4 py-2">
          {step === 1 && (
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-900">1. Tell us about yourself</h3>
              <p className="text-sm text-slate-600">
                Let's customize your career operating system to match your background. You don't need any prior tech experience!
              </p>
              <div className="space-y-3 pt-2">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-slate-700">Your Preferred Name</span>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="e.g., Alex Johnson"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (nameInput.trim()) updateProfile({ name: nameInput.trim() });
                    setNotSureYet(true);
                    handleNext();
                  }}
                  className="w-full py-2 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  I'm not sure yet — skip for now
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-900">2. Choose a career direction</h3>
              <p className="text-sm text-slate-600">
                Pick a target role or explore general paths. Your North Star is your current target career direction.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  { title: "Full-Stack AI Systems Engineer", desc: "Build modern web and AI apps" },
                  { title: "Software Engineer", desc: "Build reliable backend and frontend systems" },
                  { title: "Product & Developer Tools Specialist", desc: "Create developer utilities and workflows" },
                ].map((role) => (
                  <button
                    key={role.title}
                    type="button"
                    onClick={() => {
                      updateProfile({ northStarRole: role.title });
                      handleNext();
                    }}
                    className="p-4 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 text-left transition-all space-y-1"
                  >
                    <p className="text-sm font-semibold text-slate-900">{role.title}</p>
                    <p className="text-xs text-slate-500">{role.desc}</p>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-2.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors mt-2"
              >
                Not sure yet — help me decide later
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-900">3. Review your skill gaps</h3>
              <p className="text-sm text-slate-600">
                Skill Readiness measures how prepared you are for your target role. Here are the core skills CareerOS has lined up for you:
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>Core Skill Focus</span>
                  <span>Estimated Time</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-medium text-slate-900">TypeScript & Modern Web</span>
                    <span className="text-xs text-slate-500">2 weeks</span>
                  </div>
                  <div className="flex items-center justify-between text-sm bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="font-medium text-slate-900">API & Database Design</span>
                    <span className="text-xs text-slate-500">2 weeks</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-900">4. Create your four-week plan</h3>
              <p className="text-sm text-slate-600">
                Your Roadmap is the step-by-step plan that takes you toward your goal, broken down into manageable weekly milestones.
              </p>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
                <p className="text-xs font-semibold text-blue-900">Phase 1: Foundation & Setup</p>
                <p className="text-sm text-slate-800">Complete Milestone 1: Master core concepts and build your first practice project.</p>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-slate-900">5. Complete your first action</h3>
              <p className="text-sm text-slate-600">
                Proof of Work refers to projects that show employers what you can build. You're ready to start your journey!
              </p>
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <p className="text-sm text-emerald-900 font-medium">
                  Your CareerOS workspace is fully configured and ready. Click finish to view your Command Center!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <span className="text-xs text-slate-500 font-mono-tabular">Step {step} of 5</span>
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm"
            >
              {step === 5 ? "Get Started" : "Continue"}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
