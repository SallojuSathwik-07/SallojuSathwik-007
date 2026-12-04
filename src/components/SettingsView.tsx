import React, { useState } from "react";
import {
  Settings,
  Moon,
  Sun,
  Globe,
  UserCheck,
  Shield,
  CheckCircle,
  Cpu,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCareer } from "../context/CareerContext";

export function SettingsView() {
  const { state, resetDemoState } = useCareer();
  const [theme, setTheme] = useState<"dark" | "light" | "system">("dark");
  const [language, setLanguage] = useState<"en" | "es" | "fr" | "de" | "hi">("en");
  const [savedMessage, setSavedMessage] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="border-b border-slate-800 pb-6 space-y-1">
        <p className="text-xs font-medium text-blue-400">
          CareerOS Preferences & Account Status
        </p>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-blue-400" aria-hidden="true" />
          Settings & Account Dashboard
        </h1>
        <p className="text-sm text-slate-400">
          Manage your application theme, preferred language, account verification status, and workspace integrations.
        </p>
      </div>

      {savedMessage && (
        <div className="p-4 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          Preferences saved successfully!
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* AI & Model Configuration Status */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Cpu className="w-5 h-5 text-blue-400" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">AI Model & Secret Status</h2>
              <p className="text-xs text-slate-400">Secure configuration overview</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Primary AI Provider</p>
                <p className="text-sm font-semibold text-emerald-400 mt-0.5">AI provider configured</p>
              </div>
              <CheckCircle className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            </div>

            <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Fallback Resilience Model</p>
                <p className="text-sm font-semibold text-emerald-400 mt-0.5">Fallback model configured</p>
              </div>
              <CheckCircle className="w-5 h-5 text-emerald-400" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Appearance & Theme Settings */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Moon className="w-5 h-5 text-blue-400" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">Interface & Theme</h2>
              <p className="text-xs text-slate-400">Choose your preferred visual mode for CareerOS</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { id: "dark", label: "Dark Mode", icon: Moon, desc: "High-contrast dark slate" },
              { id: "light", label: "Light Mode", icon: Sun, desc: "Clean professional white" },
              { id: "system", label: "System Sync", icon: Cpu, desc: "Match operating system" },
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id as "dark" | "light" | "system")}
                  aria-label={`Select ${item.label}`}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between gap-3 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isSelected
                      ? "border-blue-500 bg-blue-950/30 text-slate-100 ring-1 ring-blue-500"
                      : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon className={`w-5 h-5 ${isSelected ? "text-blue-400" : "text-slate-500"}`} aria-hidden="true" />
                    {isSelected && <CheckCircle className="w-4 h-4 text-blue-400" aria-hidden="true" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Selection */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <Globe className="w-5 h-5 text-blue-400" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">Language & Localization</h2>
              <p className="text-xs text-slate-400">Select your preferred workspace language</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { id: "en", label: "English (US)", native: "English" },
              { id: "es", label: "Spanish", native: "Español" },
              { id: "fr", label: "French", native: "Français" },
              { id: "de", label: "German", native: "Deutsch" },
              { id: "hi", label: "Hindi", native: "हिन्दी" },
            ].map((lang) => {
              const isSelected = language === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setLanguage(lang.id as any)}
                  aria-label={`Select language: ${lang.label}`}
                  className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isSelected
                      ? "border-blue-500 bg-blue-950/30 text-slate-100 ring-1 ring-blue-500"
                      : "border-slate-800 bg-slate-900/40 text-slate-400 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-slate-200">{lang.label}</p>
                    <p className="text-xs text-slate-500">{lang.native}</p>
                  </div>
                  {isSelected && <CheckCircle className="w-4 h-4 text-blue-400" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Account Status & Subscription */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <UserCheck className="w-5 h-5 text-blue-400" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-100">Account & Subscription Status</h2>
              <p className="text-xs text-slate-400">Your student membership and API quota details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-1">
              <p className="text-xs text-slate-400">Account Plan</p>
              <p className="text-base font-semibold text-slate-100 flex items-center gap-2">
                Student Pro Tier
                <span className="text-[10px] font-mono-tabular bg-emerald-950/80 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded-full">
                  Active
                </span>
              </p>
              <p className="text-xs text-slate-500">Verified academic email ({state.profile.email})</p>
            </div>

            <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-1">
              <p className="text-xs text-slate-400">AI Agent Quota</p>
              <p className="text-base font-semibold text-slate-100 flex items-center gap-2">
                Unlimited Hybrid
                <Sparkles className="w-4 h-4 text-blue-400" aria-hidden="true" />
              </p>
              <p className="text-xs text-slate-500">Gemini model integration enabled</p>
            </div>

            <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 space-y-1">
              <p className="text-xs text-slate-400">Security & Workspace</p>
              <p className="text-base font-semibold text-slate-100 flex items-center gap-2">
                Protected & Synced
                <Shield className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              </p>
              <p className="text-xs text-slate-500">Local storage sync active v1.0</p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={resetDemoState}
              aria-label="Reset Student Workspace State"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-red-400 bg-red-950/30 border border-red-900/60 rounded-lg hover:bg-red-900/40 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Student Workspace State
            </button>

            <button
              type="submit"
              aria-label="Save Preferences"
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Save Preferences
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
