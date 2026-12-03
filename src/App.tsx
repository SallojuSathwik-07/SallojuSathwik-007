import React, { useState } from "react";
import {
  LayoutGrid,
  Compass,
  Map,
  GraduationCap,
  Hammer,
  Trophy,
  UserCheck,
  Briefcase,
  Sparkles,
  Workflow,
  ShieldCheck,
  Menu,
  X,
  RotateCcw,
} from "lucide-react";
import { CareerProvider, useCareer } from "./context/CareerContext";
import { ModuleId } from "./types/career";
import { OverviewView } from "./components/OverviewView";
import { DiscoverView } from "./components/DiscoverView";
import { RoadmapView } from "./components/RoadmapView";
import { LearnView } from "./components/LearnView";
import { ShowcaseView } from "./components/ShowcaseView";
import { OpportunitiesView } from "./components/OpportunitiesView";
import { IdentityView } from "./components/IdentityView";
import { JobsView } from "./components/JobsView";
import { AgentPanel, AgentView } from "./components/AgentView";
import { WorkflowsView } from "./components/WorkflowsView";
import { GovernanceView } from "./components/GovernanceView";

interface NavItem {
  id: ModuleId;
  num?: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Command Center", icon: LayoutGrid },
  { id: "discover", num: "01", label: "Discover", icon: Compass },
  { id: "roadmap", num: "02", label: "Roadmap", icon: Map },
  { id: "learn", num: "03", label: "Learn & Upskill", icon: GraduationCap },
  { id: "showcase", num: "04", label: "Build & Showcase", icon: Hammer },
  { id: "opportunities", num: "05", label: "Opportunities", icon: Trophy },
  { id: "identity", num: "06", label: "Identity", icon: UserCheck },
  { id: "jobs", num: "07", label: "Internships & Jobs", icon: Briefcase },
  { id: "agent", num: "08", label: "AI Career Agent", icon: Sparkles },
  { id: "workflows", num: "09", label: "Workflows & Tasks", icon: Workflow },
  { id: "governance", num: "10", label: "Integrations & Gov", icon: ShieldCheck },
];

function CareerWorkspace() {
  const {
    state,
    activeModule,
    setActiveModule,
    isAgentDrawerOpen,
    setIsAgentDrawerOpen,
    resetDemoState,
  } = useCareer();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-20">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleSelectModule("overview")}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            CareerOS
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                {item.num && (
                  <span
                    className={`font-mono-tabular text-xs shrink-0 ${
                      isActive ? "text-blue-600" : "text-slate-400"
                    }`}
                  >
                    {item.num}
                  </span>
                )}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Student Profile Anchor & Reset */}
        <div className="p-4 border-t border-slate-200 space-y-3">
          <button
            type="button"
            onClick={() => handleSelectModule("identity")}
            className="w-full text-left flex items-center gap-3 hover:bg-slate-50 p-1.5 rounded-lg transition-colors"
          >
            <img
              src={state.profile.avatarUrl}
              alt={state.profile.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {state.profile.name}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {state.profile.northStarRole}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={resetDemoState}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Student Workspace
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-white h-full border-r border-slate-200 flex flex-col z-50">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                CareerOS
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.num && (
                      <span className="font-mono-tabular text-xs">
                        {item.num}
                      </span>
                    )}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="no-print sticky top-0 z-10 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-slate-400 hidden sm:inline">CareerOS</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate">
                {activeNav.num ? `${activeNav.num}. ${activeNav.label}` : activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 truncate max-w-[260px]">
              Target: {state.profile.northStarRole}
            </span>
            {activeModule !== "agent" && (
              <button
                type="button"
                onClick={() => setIsAgentDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI Career Agent
              </button>
            )}
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {activeModule === "overview" && <OverviewView />}
          {activeModule === "discover" && <DiscoverView />}
          {activeModule === "roadmap" && <RoadmapView />}
          {activeModule === "learn" && <LearnView />}
          {activeModule === "showcase" && <ShowcaseView />}
          {activeModule === "opportunities" && <OpportunitiesView />}
          {activeModule === "identity" && <IdentityView />}
          {activeModule === "jobs" && <JobsView />}
          {activeModule === "agent" && <AgentView />}
          {activeModule === "workflows" && <WorkflowsView />}
          {activeModule === "governance" && <GovernanceView />}
        </main>
      </div>

      {/* Persistent Slide-Over AI Career Agent Drawer */}
      {isAgentDrawerOpen && activeModule !== "agent" && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/25"
            onClick={() => setIsAgentDrawerOpen(false)}
          />
          <aside className="relative w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col z-10 shadow-xl">
            <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  AI Career Agent
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAgentDrawerOpen(false);
                    setActiveModule("agent");
                  }}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
                >
                  Expand Full View
                </button>
                <button
                  type="button"
                  onClick={() => setIsAgentDrawerOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-900"
                  aria-label="Close AI Career Agent"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <AgentPanel compact />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <CareerProvider>
      <CareerWorkspace />
    </CareerProvider>
  );
}
