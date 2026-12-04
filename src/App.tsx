import React, { useState, useEffect, useRef } from "react";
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
  Settings,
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
import { SettingsView } from "./components/SettingsView";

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
  { id: "settings", label: "Settings & Account", icon: Settings },
];

function BreadcrumbNav({ activeModule }: { activeModule: ModuleId }) {
  const moduleLabels: Record<ModuleId, { group: string; label: string }> = {
    overview: { group: "Workspace", label: "Command Center" },
    discover: { group: "Discover", label: "Career Paths" },
    roadmap: { group: "Roadmap", label: "Execution Phases" },
    learn: { group: "Learn & Upskill", label: "Diagnostic Skill Check" },
    showcase: { group: "Build & Showcase", label: "Portfolio Blueprint" },
    opportunities: { group: "Opportunities", label: "Fellowships & Pitches" },
    identity: { group: "Identity", label: "Professional Identity" },
    jobs: { group: "Internships & Jobs", label: "AI Mock Interview" },
    agent: { group: "AI Career Agent", label: "Conversational Strategist" },
    workflows: { group: "Workflows", label: "Research & Artifacts" },
    governance: { group: "Governance", label: "Integrations & Audit" },
    settings: { group: "Settings", label: "Preferences" },
  };

  const current = moduleLabels[activeModule] || { group: "Workspace", label: "Command Center" };

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm truncate">
      <span className="text-slate-500 font-medium hover:text-slate-700 transition-colors whitespace-nowrap">CareerOS</span>
      <span className="text-slate-300" aria-hidden="true">&gt;</span>
      <span className="text-slate-500 font-medium whitespace-nowrap">{current.group}</span>
      {current.group !== current.label && (
        <>
          <span className="text-slate-300" aria-hidden="true">&gt;</span>
          <span className="font-semibold text-slate-900 truncate">{current.label}</span>
        </>
      )}
    </nav>
  );
}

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
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Focus trapping, Escape-key closing, and focus restoration for mobile drawer
  useEffect(() => {
    if (mobileMenuOpen) {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setMobileMenuOpen(false);
          mobileMenuButtonRef.current?.focus();
        }
        if (e.key === "Tab" && drawerRef.current) {
          const focusable = drawerRef.current.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          );
          if (focusable.length > 0) {
            const first = focusable[0] as HTMLElement;
            const last = focusable[focusable.length - 1] as HTMLElement;
            if (e.shiftKey && document.activeElement === first) {
              last.focus();
              e.preventDefault();
            } else if (!e.shiftKey && document.activeElement === last) {
              first.focus();
              e.preventDefault();
            }
          }
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      setTimeout(() => {
        const firstBtn = drawerRef.current?.querySelector("button");
        firstBtn?.focus();
      }, 50);
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [mobileMenuOpen]);

  const handleSelectModule = (id: ModuleId) => {
    setActiveModule(id);
    setMobileMenuOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
    mobileMenuButtonRef.current?.focus();
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside aria-label="Desktop Navigation" className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-20">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleSelectModule("overview")}
            aria-label="CareerOS Command Center"
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-md"
          >
            CareerOS
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1" aria-label="Sidebar Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                aria-label={`Navigate to ${item.label}`}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  isActive
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                {item.num && (
                  <span
                    aria-hidden="true"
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
            aria-label={`View student profile: ${state.profile.name}`}
            className="w-full text-left flex items-center gap-3 hover:bg-slate-50 p-1.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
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
            aria-label="Reset Student Workspace"
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset Student Workspace
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation Menu">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={handleCloseMobileMenu}
            aria-hidden="true"
          />
          <aside ref={drawerRef} className="relative w-64 max-w-full bg-white h-full border-r border-slate-200 flex flex-col z-50 shadow-2xl">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                CareerOS
              </span>
              <button
                type="button"
                onClick={handleCloseMobileMenu}
                className="p-1.5 text-slate-500 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1" aria-label="Mobile Navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    aria-label={`Navigate to ${item.label}`}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isActive
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {item.num && (
                      <span className="font-mono-tabular text-xs" aria-hidden="true">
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
              ref={mobileMenuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <BreadcrumbNav activeModule={activeModule} />
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500 truncate max-w-[260px]">
              Target: {state.profile.northStarRole}
            </span>
            {activeModule !== "agent" && (
              <button
                type="button"
                onClick={() => setIsAgentDrawerOpen(true)}
                aria-label="Open AI Career Agent assistant"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                AI Career Agent
              </button>
            )}
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto" role="main">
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
          {activeModule === "settings" && <SettingsView />}
        </main>
      </div>

      {/* Persistent Slide-Over AI Career Agent Drawer */}
      {isAgentDrawerOpen && activeModule !== "agent" && (
        <div className="no-print fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="AI Career Agent Panel">
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs"
            onClick={() => setIsAgentDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col z-10 shadow-2xl">
            <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" aria-hidden="true" />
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
                  aria-label="Expand AI Career Agent to full page view"
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-blue-500 rounded px-1"
                >
                  Expand Full View
                </button>
                <button
                  type="button"
                  onClick={() => setIsAgentDrawerOpen(false)}
                  aria-label="Close AI Career Agent panel"
                  className="p-1.5 text-slate-400 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-md"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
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
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .catch(() => {})
      .finally(() => {
        setTimeout(() => setIsInitializing(false), 700);
      });
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-slate-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center font-bold text-2xl text-white shadow-xl animate-pulse">
            C
          </div>
          <span className="text-3xl font-extrabold tracking-tight">CareerOS</span>
        </div>
        <p className="text-sm font-medium text-slate-300 text-center max-w-sm mb-4">
          CareerOS is waking up. This usually takes a few seconds.
        </p>
        <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="w-full h-full bg-blue-500 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <CareerProvider>
      <CareerWorkspace />
    </CareerProvider>
  );
}
