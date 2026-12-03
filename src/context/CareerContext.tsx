import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { INITIAL_CAREER_STATE } from "../data/initialCareerState";
import { careerApi } from "../services/careerApi";
import {
  AgentAction,
  AgentMessage,
  AuditLogEntry,
  CareerEventName,
  CareerState,
  CollaboratorMember,
  CollaboratorRole,
  DiscoveredPath,
  GeneratedArtifact,
  JobApplicationStage,
  JobOpportunity,
  ModuleId,
  OpportunityItem,
  RoadmapPhase,
  SafetyPolicy,
  ShowcaseProject,
  SkillItem,
  StudentProfile,
  WorkflowDefinition,
  WorkflowRun,
  WorkflowStepTrace,
} from "../types/career";

const STORAGE_KEY = "careeros_state_v1";

interface CareerContextValue {
  state: CareerState;
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  isAgentDrawerOpen: boolean;
  setIsAgentDrawerOpen: (open: boolean) => void;
  updateProfile: (patch: Partial<StudentProfile>) => void;
  setDiscoveryResults: (claritySummary: string, paths: DiscoveredPath[]) => void;
  adoptNorthStarPath: (path: DiscoveredPath) => void;
  setRoadmap: (strategyNote: string, phases: RoadmapPhase[]) => void;
  toggleMilestone: (phaseNumber: number, milestoneId: string) => void;
  addMilestone: (
    phaseNumber: number,
    milestone: {
      title: string;
      linkedSkill: string;
      deliverable: string;
      estimatedHours: number;
    }
  ) => void;
  updateSkillLevel: (skillId: string, level: number, verified?: boolean) => void;
  addSkill: (skill: Omit<SkillItem, "id">) => void;
  addProject: (project: Omit<ShowcaseProject, "id">) => void;
  toggleProjectStep: (projectId: string, stepIndex: number) => void;
  updateProject: (projectId: string, patch: Partial<ShowcaseProject>) => void;
  updateOpportunityStatus: (
    oppId: string,
    status: OpportunityItem["status"]
  ) => void;
  addOpportunity: (opp: Omit<OpportunityItem, "id">) => void;
  updateJobStage: (jobId: string, stage: JobApplicationStage) => void;
  addJob: (job: Omit<JobOpportunity, "id">) => void;
  appendAgentMessage: (msg: AgentMessage) => void;
  applyAgentAction: (messageId: string, action: AgentAction) => void;
  clearAgentMessages: () => void;
  toggleWorkflow: (workflowId: string) => void;
  addWorkflow: (workflow: Omit<WorkflowDefinition, "id">) => void;
  runWorkflowNow: (
    workflowId: string,
    overrides?: {
      query?: string;
      targetUrl?: string;
      format?: "csv" | "slides" | "code" | "markdown";
      triggerSource?: string;
    }
  ) => Promise<void>;
  resolveWorkflowApproval: (runId: string, approved: boolean) => void;
  addArtifact: (artifact: Omit<GeneratedArtifact, "id">) => void;
  updateIntegration: (
    integrationId: string,
    patch: Partial<{ connected: boolean; accountHandle: string; lastSyncedAt: string }>
  ) => void;
  addCollaborator: (member: { name: string; email: string; role: CollaboratorRole }) => void;
  toggleCollaboratorPermission: (
    memberId: string,
    perm: keyof CollaboratorMember["permissions"]
  ) => void;
  removeCollaborator: (memberId: string) => void;
  updateSafetyPolicy: (patch: Partial<SafetyPolicy>) => void;
  appendAuditLog: (entry: Omit<AuditLogEntry, "id" | "timestamp">) => void;
  resetDemoState: () => void;
  computedMetrics: {
    completedMilestones: number;
    totalMilestones: number;
    roadmapPct: number;
    verifiedSkillsCount: number;
    totalSkillsCount: number;
    avgSkillReadinessPct: number;
    shippedProjectsCount: number;
    activeOpportunitiesCount: number;
    activeApplicationsCount: number;
    pendingApprovalsCount: number;
  };
}

const CareerContext = createContext<CareerContextValue | null>(null);

function nowLabel() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function CareerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CareerState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<CareerState>;
        return {
          ...INITIAL_CAREER_STATE,
          ...parsed,
          agentMessages:
            Array.isArray(parsed.agentMessages) && parsed.agentMessages.length > 0
              ? parsed.agentMessages
              : INITIAL_CAREER_STATE.agentMessages,
          workflows: parsed.workflows ?? INITIAL_CAREER_STATE.workflows,
          workflowRuns: parsed.workflowRuns ?? INITIAL_CAREER_STATE.workflowRuns,
          artifacts: parsed.artifacts ?? INITIAL_CAREER_STATE.artifacts,
          integrations: parsed.integrations ?? INITIAL_CAREER_STATE.integrations,
          collaborators: parsed.collaborators ?? INITIAL_CAREER_STATE.collaborators,
          safetyPolicy: parsed.safetyPolicy ?? INITIAL_CAREER_STATE.safetyPolicy,
          auditLogs: parsed.auditLogs ?? INITIAL_CAREER_STATE.auditLogs,
        };
      }
    } catch {
      // Ignore malformed storage and start fresh
    }
    return INITIAL_CAREER_STATE;
  });

  const [activeModule, setActiveModule] = useState<ModuleId>("overview");
  const [isAgentDrawerOpen, setIsAgentDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const setDiscoveryResults = (
    claritySummary: string,
    paths: DiscoveredPath[]
  ) => {
    setState((prev) => ({
      ...prev,
      claritySummary,
      discoveredPaths: paths,
    }));
  };

  const adoptNorthStarPath = (path: DiscoveredPath) => {
    setState((prev) => {
      const existingNames = new Set(
        prev.skills.map((s) => s.name.toLowerCase())
      );
      const newSkills: SkillItem[] = path.coreSkillsRequired
        .filter((name) => !existingNames.has(name.toLowerCase()))
        .map((name, idx) => ({
          id: `sk-adopted-${Date.now()}-${idx}`,
          name,
          category: path.domain,
          currentLevel: path.missingSkills.includes(name) ? 35 : 65,
          targetLevel: 85,
          verified: false,
          recommendedResource: `Core ${name} Applied Track`,
          resourceDuration: "8 hrs",
        }));

      return {
        ...prev,
        profile: {
          ...prev.profile,
          northStarRole: path.title,
          northStarDomain: path.domain,
        },
        skills: [...prev.skills, ...newSkills],
      };
    });
  };

  const setRoadmap = (strategyNote: string, phases: RoadmapPhase[]) => {
    setState((prev) => ({
      ...prev,
      roadmapStrategyNote: strategyNote,
      roadmapPhases: phases,
    }));
  };

  const toggleMilestone = (phaseNumber: number, milestoneId: string) => {
    setState((prev) => {
      let toggledSkillName: string | null = null;
      let becameCompleted = false;

      const updatedPhases = prev.roadmapPhases.map((phase) => {
        if (phase.phaseNumber !== phaseNumber) return phase;
        return {
          ...phase,
          milestones: phase.milestones.map((ms) => {
            if (ms.id !== milestoneId) return ms;
            becameCompleted = !ms.completed;
            toggledSkillName = ms.linkedSkill;
            return { ...ms, completed: !ms.completed };
          }),
        };
      });

      const updatedSkills = prev.skills.map((sk) => {
        if (
          toggledSkillName &&
          sk.name.toLowerCase() === toggledSkillName.toLowerCase()
        ) {
          const delta = becameCompleted ? 8 : -8;
          const nextLevel = Math.max(10, Math.min(100, sk.currentLevel + delta));
          return {
            ...sk,
            currentLevel: nextLevel,
            verified: nextLevel >= sk.targetLevel ? true : sk.verified,
          };
        }
        return sk;
      });

      return {
        ...prev,
        roadmapPhases: updatedPhases,
        skills: updatedSkills,
      };
    });
  };

  const addMilestone = (
    phaseNumber: number,
    milestone: {
      title: string;
      linkedSkill: string;
      deliverable: string;
      estimatedHours: number;
    }
  ) => {
    setState((prev) => ({
      ...prev,
      roadmapPhases: prev.roadmapPhases.map((phase) =>
        phase.phaseNumber === phaseNumber
          ? {
              ...phase,
              milestones: [
                ...phase.milestones,
                {
                  id: `ms-${Date.now()}`,
                  ...milestone,
                  completed: false,
                },
              ],
            }
          : phase
      ),
    }));
  };

  const createEventRuns = (
    prev: CareerState,
    eventName: CareerEventName,
    contextLabel: string
  ): { runs: WorkflowRun[]; logs: AuditLogEntry[] } => {
    const matching = prev.workflows.filter(
      (wf) => wf.enabled && wf.triggerType === "event" && wf.eventTrigger === eventName
    );
    if (matching.length === 0) return { runs: [], logs: [] };

    const timestamp = nowLabel();
    const runs: WorkflowRun[] = matching.map((wf) => {
      const needsApproval =
        wf.requiresApproval && prev.safetyPolicy.requireApprovalForStateWrites;
      return {
        id: `run-evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        workflowId: wf.id,
        workflowName: wf.name,
        triggerSource: `Event · ${eventName} (${contextLabel})`,
        status: needsApproval ? "awaiting_approval" : "completed",
        startedAt: `Today · ${timestamp}`,
        totalDurationMs: 280,
        approvalSummary: needsApproval
          ? `Event "${eventName}" fired for ${contextLabel}. Approve adding an automated milestone to your Roadmap.`
          : undefined,
        pendingActionPayload: needsApproval
          ? {
              type: "ADD_ROADMAP_MILESTONE",
              description: `Automated prep milestone for ${contextLabel}`,
              data: {
                title: `Follow-up deliverable for ${contextLabel}`,
                linkedSkill: prev.skills[0]?.name || "System Design",
                deliverable: `Synthesized action triggered by ${eventName}`,
                estimatedHours: 4,
                phaseNumber: 3,
              },
            }
          : undefined,
        traces: wf.steps.map((s, idx) => ({
          stepId: s.id,
          name: s.name,
          kind: s.kind,
          status:
            needsApproval && s.kind === "approval_gate"
              ? "awaiting_approval"
              : idx === wf.steps.length - 1 && needsApproval
                ? "awaiting_approval"
                : "completed",
          durationMs: 120 + idx * 45,
          inputSummary: `Event payload: ${contextLabel}`,
          outputSummary:
            s.kind === "approval_gate" && needsApproval
              ? "Paused at Human Approval Gate"
              : `Processed ${s.name}`,
        })),
      };
    });

    const logs: AuditLogEntry[] = matching.map((wf) => ({
      id: `aud-evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: `Today · ${timestamp}`,
      actor: "Event Bus",
      action: `Triggered "${wf.name}" on ${eventName}`,
      target: contextLabel,
      outcome:
        wf.requiresApproval && prev.safetyPolicy.requireApprovalForStateWrites
          ? "Allowed"
          : "Approved",
    }));

    return { runs, logs };
  };

  const updateSkillLevel = (
    skillId: string,
    level: number,
    verified?: boolean
  ) => {
    setState((prev) => {
      const target = prev.skills.find((s) => s.id === skillId);
      const becameVerified = Boolean(verified && target && !target.verified);
      const nextSkills = prev.skills.map((s) =>
        s.id === skillId
          ? {
              ...s,
              currentLevel: Math.max(0, Math.min(100, level)),
              verified: verified !== undefined ? verified : s.verified,
            }
          : s
      );

      const triggered = becameVerified && target
        ? createEventRuns(prev, "skill.verified", target.name)
        : { runs: [], logs: [] };

      return {
        ...prev,
        skills: nextSkills,
        workflowRuns: [...triggered.runs, ...prev.workflowRuns],
        auditLogs: [...triggered.logs, ...prev.auditLogs],
      };
    });
  };

  const addSkill = (skill: Omit<SkillItem, "id">) => {
    setState((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { ...skill, id: `sk-${Date.now()}` },
      ],
    }));
  };

  const addProject = (project: Omit<ShowcaseProject, "id">) => {
    setState((prev) => ({
      ...prev,
      projects: [
        { ...project, id: `proj-${Date.now()}` },
        ...prev.projects,
      ],
    }));
  };

  const toggleProjectStep = (projectId: string, stepIndex: number) => {
    setState((prev) => {
      let shippedProjectTitle: string | null = null;

      const updatedProjects = prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const exists = p.completedSteps.includes(stepIndex);
        const nextSteps = exists
          ? p.completedSteps.filter((i) => i !== stepIndex)
          : [...p.completedSteps, stepIndex];
        const nextStatus: ShowcaseProject["status"] =
          nextSteps.length === p.buildSteps.length && p.buildSteps.length > 0
            ? "shipped"
            : nextSteps.length > 0
              ? "in_progress"
              : "planned";
        if (nextStatus === "shipped" && p.status !== "shipped") {
          shippedProjectTitle = p.title;
        }
        return {
          ...p,
          completedSteps: nextSteps,
          status: nextStatus,
        };
      });

      const triggered = shippedProjectTitle
        ? createEventRuns(prev, "project.shipped", shippedProjectTitle)
        : { runs: [], logs: [] };

      return {
        ...prev,
        projects: updatedProjects,
        workflowRuns: [...triggered.runs, ...prev.workflowRuns],
        auditLogs: [...triggered.logs, ...prev.auditLogs],
      };
    });
  };

  const updateProject = (
    projectId: string,
    patch: Partial<ShowcaseProject>
  ) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? { ...p, ...patch } : p
      ),
    }));
  };

  const updateOpportunityStatus = (
    oppId: string,
    status: OpportunityItem["status"]
  ) => {
    setState((prev) => {
      const opp = prev.opportunities.find((o) => o.id === oppId);
      const becameRegistered =
        status === "registered" && opp && opp.status !== "registered";
      const triggered =
        becameRegistered && opp
          ? createEventRuns(prev, "opportunity.registered", opp.title)
          : { runs: [], logs: [] };

      return {
        ...prev,
        opportunities: prev.opportunities.map((o) =>
          o.id === oppId ? { ...o, status } : o
        ),
        workflowRuns: [...triggered.runs, ...prev.workflowRuns],
        auditLogs: [...triggered.logs, ...prev.auditLogs],
      };
    });
  };

  const addOpportunity = (opp: Omit<OpportunityItem, "id">) => {
    setState((prev) => ({
      ...prev,
      opportunities: [
        { ...opp, id: `opp-${Date.now()}` },
        ...prev.opportunities,
      ],
    }));
  };

  const updateJobStage = (jobId: string, stage: JobApplicationStage) => {
    setState((prev) => {
      const job = prev.jobs.find((j) => j.id === jobId);
      const becameInterviewing =
        stage === "interviewing" && job && job.stage !== "interviewing";
      const triggered =
        becameInterviewing && job
          ? createEventRuns(
              prev,
              "job.interviewing",
              `${job.company} (${job.role})`
            )
          : { runs: [], logs: [] };

      return {
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, stage } : j)),
        workflowRuns: [...triggered.runs, ...prev.workflowRuns],
        auditLogs: [...triggered.logs, ...prev.auditLogs],
      };
    });
  };

  const addJob = (job: Omit<JobOpportunity, "id">) => {
    setState((prev) => ({
      ...prev,
      jobs: [{ ...job, id: `job-${Date.now()}` }, ...prev.jobs],
    }));
  };

  const appendAgentMessage = (msg: AgentMessage) => {
    setState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, msg],
    }));
  };

  const clearAgentMessages = () => {
    setState((prev) => ({
      ...prev,
      agentMessages: INITIAL_CAREER_STATE.agentMessages,
    }));
  };

  const applyAgentAction = (messageId: string, action: AgentAction) => {
    let payload: Record<string, unknown> = {};
    try {
      const cleaned = (action.payloadJson || "{}")
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/i, "");
      payload = JSON.parse(cleaned || "{}");
    } catch {
      payload = {};
    }

    const normalizedType = (action.actionType || "").trim().toUpperCase();

    setState((prev) => {
      let nextState = { ...prev };

      if (normalizedType === "ADD_ROADMAP_MILESTONE") {
        const targetPhase = Number(payload.phaseNumber) || 2;
        const safePhase = nextState.roadmapPhases.some(
          (p) => p.phaseNumber === targetPhase
        )
          ? targetPhase
          : nextState.roadmapPhases[0]?.phaseNumber ?? 1;

        nextState = {
          ...nextState,
          roadmapPhases: nextState.roadmapPhases.map((phase) =>
            phase.phaseNumber === safePhase
              ? {
                  ...phase,
                  milestones: [
                    ...phase.milestones,
                    {
                      id: `ms-agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      title: String(payload.title || action.label),
                      linkedSkill: String(payload.linkedSkill || "System Design"),
                      deliverable: String(
                        payload.deliverable || action.description
                      ),
                      estimatedHours: Number(payload.estimatedHours) || 8,
                      completed: false,
                    },
                  ],
                }
              : phase
          ),
        };
      } else if (normalizedType === "ADD_SKILL_TARGET") {
        const skillName = String(payload.name || payload.skill || action.label);
        const targetLvl = Number(payload.targetLevel) || 85;
        const existingIndex = nextState.skills.findIndex(
          (s) => s.name.toLowerCase() === skillName.toLowerCase()
        );
        if (existingIndex === -1) {
          nextState = {
            ...nextState,
            skills: [
              ...nextState.skills,
              {
                id: `sk-agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: skillName,
                category: String(payload.category || "Core Engineering"),
                currentLevel: 35,
                targetLevel: targetLvl,
                verified: false,
                recommendedResource: `Targeted ${skillName} Practice Module`,
                resourceDuration: "8 hrs",
              },
            ],
          };
        } else {
          nextState = {
            ...nextState,
            skills: nextState.skills.map((s, idx) =>
              idx === existingIndex
                ? { ...s, targetLevel: Math.max(s.targetLevel, targetLvl) }
                : s
            ),
          };
        }
      } else if (normalizedType === "ADD_PROJECT_DRAFT") {
        const stack = Array.isArray(payload.stackList)
          ? payload.stackList.map(String)
          : typeof payload.stackList === "string"
            ? payload.stackList.split(",").map((s) => s.trim()).filter(Boolean)
            : ["TypeScript", "React", "Node.js"];
        nextState = {
          ...nextState,
          projects: [
            {
              id: `proj-agent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              title: String(payload.title || action.label),
              tagline: String(payload.tagline || action.description),
              problemStatement: String(
                payload.problemStatement ||
                  "Close key skill gaps with production-grade proof of work."
              ),
              status: "planned",
              architectureStack: stack.length > 0 ? stack : ["TypeScript"],
              targetSkills: stack.slice(0, 2),
              buildSteps: [
                "Define architecture & data model",
                "Implement core service & automated tests",
                "Build interactive demo & telemetry view",
                "Publish technical README & resume summary",
              ],
              completedSteps: [],
              resumeBullet: String(payload.tagline || action.description),
              repoUrl: "",
              demoUrl: "",
              featuredOnResume: false,
            },
            ...nextState.projects,
          ],
        };
      } else if (normalizedType === "UPDATE_HEADLINE") {
        const nextHeadline = String(
          payload.headline ||
            payload.newHeadline ||
            payload.text ||
            action.description ||
            nextState.profile.headline
        );
        nextState = {
          ...nextState,
          profile: {
            ...nextState.profile,
            headline: nextHeadline,
          },
        };
      }

      nextState.agentMessages = nextState.agentMessages.map((m) =>
        m.id === messageId
          ? {
              ...m,
              suggestedActions: m.suggestedActions?.map((a) =>
                a.id === action.id ||
                (a.actionType === action.actionType && a.label === action.label)
                  ? { ...a, applied: true }
                  : a
              ),
            }
          : m
      );

      nextState.auditLogs = [
        {
          id: `aud-agt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: `Today · ${nowLabel()}`,
          actor: `${prev.profile.name} (AI Career Agent)`,
          action: `Applied ${normalizedType || "ACTION"}: ${action.label}`,
          target: action.description,
          outcome: "Approved",
        },
        ...prev.auditLogs,
      ];

      return nextState;
    });
  };

  const toggleWorkflow = (workflowId: string) => {
    setState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((wf) =>
        wf.id === workflowId ? { ...wf, enabled: !wf.enabled } : wf
      ),
    }));
  };

  const addWorkflow = (workflow: Omit<WorkflowDefinition, "id">) => {
    setState((prev) => ({
      ...prev,
      workflows: [{ ...workflow, id: `wf-${Date.now()}` }, ...prev.workflows],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: `Today · ${nowLabel()}`,
          actor: `${prev.profile.name} (Owner)`,
          action: `Created workflow "${workflow.name}"`,
          target: workflow.triggerType,
          outcome: "Allowed",
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const runWorkflowNow = async (
    workflowId: string,
    overrides?: {
      query?: string;
      targetUrl?: string;
      format?: "csv" | "slides" | "code" | "markdown";
      triggerSource?: string;
    }
  ) => {
    const wf = state.workflows.find((w) => w.id === workflowId);
    if (!wf) return;

    const runId = `run-${Date.now()}`;
    const startedAt = `Today · ${nowLabel()}`;
    const runStartMs = Date.now();
    const targetUrl = overrides?.targetUrl ?? wf.targetUrl ?? "";
    const query =
      overrides?.query ??
      wf.researchQuery ??
      `${state.profile.northStarRole} engineering practices and skills`;
    const format = overrides?.format ?? wf.artifactFormat ?? "markdown";

    // Domain allowlist safety check
    if (targetUrl && state.safetyPolicy.allowedDomains.length > 0) {
      try {
        const hostname = new URL(targetUrl).hostname.replace(/^www\./, "");
        const allowed = state.safetyPolicy.allowedDomains.some(
          (d) => hostname === d || hostname.endsWith(`.${d}`)
        );
        if (!allowed) {
          const blockedRun: WorkflowRun = {
            id: runId,
            workflowId: wf.id,
            workflowName: wf.name,
            triggerSource: overrides?.triggerSource || "Manual Execution",
            status: "failed",
            startedAt,
            totalDurationMs: Date.now() - runStartMs,
            traces: [
              {
                stepId: wf.steps[0]?.id || "safety-check",
                name: "Domain Allowlist Policy Check",
                kind: "web_research",
                status: "failed",
                durationMs: 12,
                inputSummary: targetUrl,
                outputSummary: "Blocked by Safety Policy",
                error: `Domain "${hostname}" is not in Governance Allowed Domains.`,
              },
            ],
          };
          setState((prev) => ({
            ...prev,
            workflowRuns: [blockedRun, ...prev.workflowRuns],
            auditLogs: [
              {
                id: `aud-${Date.now()}`,
                timestamp: startedAt,
                actor: "Safety Policy Engine",
                action: `Blocked URL access to ${hostname}`,
                target: wf.name,
                outcome: "Blocked",
              },
              ...prev.auditLogs,
            ],
          }));
          return;
        }
      } catch {
        // Invalid URL will be ignored/caught below
      }
    }

    // Initialize running state
    const initialRun: WorkflowRun = {
      id: runId,
      workflowId: wf.id,
      workflowName: wf.name,
      triggerSource: overrides?.triggerSource || "Manual Execution",
      status: "running",
      startedAt,
      totalDurationMs: 0,
      traces: wf.steps
        .slice(0, state.safetyPolicy.maxStepsPerExecution)
        .map((s) => ({
          stepId: s.id,
          name: s.name,
          kind: s.kind,
          status: "pending",
          durationMs: 0,
          inputSummary: s.description,
          outputSummary: "Queued",
        })),
    };

    setState((prev) => ({
      ...prev,
      workflowRuns: [initialRun, ...prev.workflowRuns],
    }));

    const traces: WorkflowStepTrace[] = [...initialRun.traces];
    let researchSummary = "";
    let researchSources: Array<{ title: string; uri: string }> = [];
    let generatedArtifact: GeneratedArtifact | null = null;
    let pendingActionPayload: WorkflowRun["pendingActionPayload"] | undefined;
    let pausedForApproval = false;
    let failed = false;

    for (let i = 0; i < traces.length; i++) {
      const step = traces[i];
      const stepStart = Date.now();
      traces[i] = { ...step, status: "running" };
      setState((prev) => ({
        ...prev,
        workflowRuns: prev.workflowRuns.map((r) =>
          r.id === runId ? { ...r, traces: [...traces] } : r
        ),
      }));

      try {
        if (step.kind === "web_research") {
          const res = await careerApi.runWorkflowResearch({
            query,
            targetUrl,
            northStarRole: state.profile.northStarRole,
            allowLiveWebGrounding: state.safetyPolicy.allowLiveWebGrounding,
          });
          researchSummary = res.summaryMarkdown;
          researchSources = res.sources;
          traces[i] = {
            ...step,
            status: "completed",
            durationMs: Date.now() - stepStart,
            inputSummary: targetUrl ? `${query} (${targetUrl})` : query,
            outputSummary: `Synthesized ${researchSummary.length} chars · ${researchSources.length} web citations`,
          };
        } else if (step.kind === "browser_action" || step.kind === "synthesize") {
          const gaps = state.skills
            .filter((s) => s.currentLevel < s.targetLevel)
            .map((s) => s.name);
          traces[i] = {
            ...step,
            status: "completed",
            durationMs: Math.max(90, Date.now() - stepStart),
            inputSummary: `${state.skills.length} skills · ${state.projects.length} builds · ${state.jobs.length} roles`,
            outputSummary: `Mapped against ${gaps.length} open skill gaps (${gaps.slice(0, 3).join(", ") || "all verified"})`,
          };
        } else if (step.kind === "generate_artifact") {
          const art = await careerApi.generateWorkflowArtifact({
            format,
            topic: query,
            careerContext: {
              northStarRole: state.profile.northStarRole,
              skills: state.skills.map((s) => ({
                name: s.name,
                current: s.currentLevel,
                target: s.targetLevel,
                verified: s.verified,
              })),
              projects: state.projects.map((p) => ({
                title: p.title,
                status: p.status,
              })),
              jobs: state.jobs.map((j) => ({
                company: j.company,
                role: j.role,
                stage: j.stage,
              })),
            },
            researchSummary,
          });
          generatedArtifact = {
            id: `art-${Date.now()}`,
            title: art.title,
            format: art.format,
            filename: art.filename,
            createdAt: startedAt,
            summary: art.summary,
            content: art.content,
            sources: researchSources,
          };
          pendingActionPayload = {
            type:
              art.suggestedNextAction.type === "UPDATE_HEADLINE"
                ? "UPDATE_HEADLINE"
                : "ADD_ROADMAP_MILESTONE",
            description: art.suggestedNextAction.description,
            data: {
              title: art.suggestedNextAction.titleOrHeadline,
              headline: art.suggestedNextAction.titleOrHeadline,
              linkedSkill: state.skills[0]?.name || "System Design",
              deliverable: art.filename,
              estimatedHours: 6,
              phaseNumber: 2,
            },
          };
          traces[i] = {
            ...step,
            status: "completed",
            durationMs: Date.now() - stepStart,
            inputSummary: `Format: ${format.toUpperCase()}`,
            outputSummary: `Generated ${art.filename} (${art.content.length} chars)`,
          };
        } else if (step.kind === "approval_gate") {
          if (wf.requiresApproval && state.safetyPolicy.requireApprovalForStateWrites) {
            pausedForApproval = true;
            traces[i] = {
              ...step,
              status: "awaiting_approval",
              durationMs: Date.now() - stepStart,
              inputSummary: pendingActionPayload?.description || "CareerOS state mutation",
              outputSummary: "Paused for human sign-off before updating CareerOS",
            };
            break;
          } else {
            traces[i] = {
              ...step,
              status: "completed",
              durationMs: 20,
              inputSummary: "Auto-approve enabled in policy",
              outputSummary: "Approved automatically",
            };
          }
        } else {
          traces[i] = {
            ...step,
            status: "completed",
            durationMs: 65,
            inputSummary: "Connector sync check",
            outputSummary: "Synced CareerOS state",
          };
        }
      } catch (err) {
        failed = true;
        traces[i] = {
          ...step,
          status: "failed",
          durationMs: Date.now() - stepStart,
          inputSummary: query,
          outputSummary: "Execution failed",
          error: err instanceof Error ? err.message : "Step execution error",
        };
        break;
      }
    }

    const finalStatus: WorkflowRun["status"] = failed
      ? "failed"
      : pausedForApproval
        ? "awaiting_approval"
        : "completed";

    setState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((w) =>
        w.id === wf.id ? { ...w, lastRunAt: startedAt } : w
      ),
      artifacts: generatedArtifact
        ? [generatedArtifact, ...prev.artifacts]
        : prev.artifacts,
      workflowRuns: prev.workflowRuns.map((r) =>
        r.id === runId
          ? {
              ...r,
              status: finalStatus,
              totalDurationMs: Date.now() - runStartMs,
              artifactId: generatedArtifact?.id,
              approvalSummary: pausedForApproval
                ? pendingActionPayload?.description ||
                  "Approve applying workflow output to your CareerOS Roadmap."
                : undefined,
              pendingActionPayload: pausedForApproval
                ? pendingActionPayload
                : undefined,
              traces: [...traces],
            }
          : r
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: startedAt,
          actor: `${prev.profile.name} (Workflow Runner)`,
          action: `Executed "${wf.name}" (${finalStatus})`,
          target: generatedArtifact?.filename || wf.name,
          outcome: failed ? "Blocked" : "Allowed",
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const resolveWorkflowApproval = (runId: string, approved: boolean) => {
    setState((prev) => {
      const targetRun = prev.workflowRuns.find((r) => r.id === runId);
      if (!targetRun) return prev;

      let nextRoadmap = prev.roadmapPhases;
      let nextProfile = prev.profile;

      if (approved && targetRun.pendingActionPayload) {
        const p = targetRun.pendingActionPayload;
        if (p.type === "UPDATE_HEADLINE" && p.data.headline) {
          nextProfile = {
            ...nextProfile,
            headline: String(p.data.headline),
          };
        } else if (p.type === "ADD_ROADMAP_MILESTONE") {
          const targetPhase = Number(p.data.phaseNumber) || 2;
          const safePhase = nextRoadmap.some((ph) => ph.phaseNumber === targetPhase)
            ? targetPhase
            : nextRoadmap[0]?.phaseNumber ?? 1;
          nextRoadmap = nextRoadmap.map((phase) =>
            phase.phaseNumber === safePhase
              ? {
                  ...phase,
                  milestones: [
                    ...phase.milestones,
                    {
                      id: `ms-wf-${Date.now()}`,
                      title: String(p.data.title || p.description),
                      linkedSkill: String(p.data.linkedSkill || "System Design"),
                      deliverable: String(p.data.deliverable || "Workflow deliverable"),
                      estimatedHours: Number(p.data.estimatedHours) || 6,
                      completed: false,
                    },
                  ],
                }
              : phase
          );
        }
      }

      return {
        ...prev,
        profile: nextProfile,
        roadmapPhases: nextRoadmap,
        workflowRuns: prev.workflowRuns.map((r) =>
          r.id === runId
            ? {
                ...r,
                status: approved ? "completed" : "rejected",
                traces: r.traces.map((t) =>
                  t.status === "awaiting_approval"
                    ? {
                        ...t,
                        status: approved ? "completed" : "skipped",
                        outputSummary: approved
                          ? "Approved by human & applied to CareerOS"
                          : "Rejected by human reviewer",
                      }
                    : t
                ),
              }
            : r
        ),
        auditLogs: [
          {
            id: `aud-apr-${Date.now()}`,
            timestamp: `Today · ${nowLabel()}`,
            actor: `${prev.profile.name} (Reviewer)`,
            action: approved
              ? `Approved workflow "${targetRun.workflowName}"`
              : `Rejected workflow "${targetRun.workflowName}"`,
            target: targetRun.approvalSummary || targetRun.workflowName,
            outcome: approved ? "Approved" : "Rejected",
          },
          ...prev.auditLogs,
        ],
      };
    });
  };

  const addArtifact = (artifact: Omit<GeneratedArtifact, "id">) => {
    setState((prev) => ({
      ...prev,
      artifacts: [{ ...artifact, id: `art-${Date.now()}` }, ...prev.artifacts],
    }));
  };

  const updateIntegration = (
    integrationId: string,
    patch: Partial<{ connected: boolean; accountHandle: string; lastSyncedAt: string }>
  ) => {
    setState((prev) => {
      const target = prev.integrations.find((i) => i.id === integrationId);
      return {
        ...prev,
        integrations: prev.integrations.map((item) =>
          item.id === integrationId ? { ...item, ...patch } : item
        ),
        auditLogs: [
          {
            id: `aud-int-${Date.now()}`,
            timestamp: `Today · ${nowLabel()}`,
            actor: `${prev.profile.name} (Owner)`,
            action: patch.connected === false
              ? `Disconnected ${target?.name || integrationId}`
              : `Updated ${target?.name || integrationId}`,
            target: patch.accountHandle || target?.accountHandle || integrationId,
            outcome: "Allowed",
          },
          ...prev.auditLogs,
        ],
      };
    });
  };

  const addCollaborator = (member: {
    name: string;
    email: string;
    role: CollaboratorRole;
  }) => {
    const defaultsByRole: Record<
      CollaboratorRole,
      CollaboratorMember["permissions"]
    > = {
      Owner: {
        viewRoadmap: true,
        commentIdentity: true,
        approveWorkflows: true,
        exportData: true,
      },
      "Career Advisor": {
        viewRoadmap: true,
        commentIdentity: true,
        approveWorkflows: true,
        exportData: false,
      },
      "Peer Reviewer": {
        viewRoadmap: true,
        commentIdentity: true,
        approveWorkflows: false,
        exportData: false,
      },
      "Recruiter View": {
        viewRoadmap: false,
        commentIdentity: false,
        approveWorkflows: false,
        exportData: true,
      },
    };

    setState((prev) => ({
      ...prev,
      collaborators: [
        ...prev.collaborators,
        {
          id: `col-${Date.now()}`,
          name: member.name,
          email: member.email,
          role: member.role,
          permissions: defaultsByRole[member.role],
          addedAt: new Date().toISOString().slice(0, 10),
        },
      ],
      auditLogs: [
        {
          id: `aud-col-${Date.now()}`,
          timestamp: `Today · ${nowLabel()}`,
          actor: `${prev.profile.name} (Owner)`,
          action: `Invited ${member.name} as ${member.role}`,
          target: member.email,
          outcome: "Allowed",
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const toggleCollaboratorPermission = (
    memberId: string,
    perm: keyof CollaboratorMember["permissions"]
  ) => {
    setState((prev) => ({
      ...prev,
      collaborators: prev.collaborators.map((c) =>
        c.id === memberId && c.role !== "Owner"
          ? {
              ...c,
              permissions: {
                ...c.permissions,
                [perm]: !c.permissions[perm],
              },
            }
          : c
      ),
    }));
  };

  const removeCollaborator = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      collaborators: prev.collaborators.filter(
        (c) => c.id !== memberId || c.role === "Owner"
      ),
    }));
  };

  const updateSafetyPolicy = (patch: Partial<SafetyPolicy>) => {
    setState((prev) => ({
      ...prev,
      safetyPolicy: { ...prev.safetyPolicy, ...patch },
      auditLogs: [
        {
          id: `aud-pol-${Date.now()}`,
          timestamp: `Today · ${nowLabel()}`,
          actor: `${prev.profile.name} (Owner)`,
          action: "Updated Safety & Governance Policy",
          target: Object.keys(patch).join(", "),
          outcome: "Allowed",
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const appendAuditLog = (entry: Omit<AuditLogEntry, "id" | "timestamp">) => {
    setState((prev) => ({
      ...prev,
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: `Today · ${nowLabel()}`,
          ...entry,
        },
        ...prev.auditLogs,
      ],
    }));
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_CAREER_STATE);
  };

  const computedMetrics = useMemo(() => {
    const allMilestones = state.roadmapPhases.flatMap((p) => p.milestones);
    const completedMilestones = allMilestones.filter((m) => m.completed).length;
    const totalMilestones = allMilestones.length;
    const roadmapPct =
      totalMilestones > 0
        ? Math.round((completedMilestones / totalMilestones) * 100)
        : 0;

    const verifiedSkillsCount = state.skills.filter((s) => s.verified).length;
    const totalSkillsCount = state.skills.length;
    const avgSkillReadinessPct =
      totalSkillsCount > 0
        ? Math.round(
            state.skills.reduce(
              (acc, s) => acc + Math.min(100, (s.currentLevel / s.targetLevel) * 100),
              0
            ) / totalSkillsCount
          )
        : 0;

    const shippedProjectsCount = state.projects.filter(
      (p) => p.status === "shipped"
    ).length;

    const activeOpportunitiesCount = state.opportunities.filter(
      (o) => o.status === "saved" || o.status === "registered"
    ).length;

    const activeApplicationsCount = state.jobs.filter(
      (j) => j.stage === "applied" || j.stage === "interviewing" || j.stage === "offer"
    ).length;

    const pendingApprovalsCount = state.workflowRuns.filter(
      (r) => r.status === "awaiting_approval"
    ).length;

    return {
      completedMilestones,
      totalMilestones,
      roadmapPct,
      verifiedSkillsCount,
      totalSkillsCount,
      avgSkillReadinessPct,
      shippedProjectsCount,
      activeOpportunitiesCount,
      activeApplicationsCount,
      pendingApprovalsCount,
    };
  }, [state]);

  return (
    <CareerContext.Provider
      value={{
        state,
        activeModule,
        setActiveModule,
        isAgentDrawerOpen,
        setIsAgentDrawerOpen,
        updateProfile,
        setDiscoveryResults,
        adoptNorthStarPath,
        setRoadmap,
        toggleMilestone,
        addMilestone,
        updateSkillLevel,
        addSkill,
        addProject,
        toggleProjectStep,
        updateProject,
        updateOpportunityStatus,
        addOpportunity,
        updateJobStage,
        addJob,
        appendAgentMessage,
        applyAgentAction,
        clearAgentMessages,
        toggleWorkflow,
        addWorkflow,
        runWorkflowNow,
        resolveWorkflowApproval,
        addArtifact,
        updateIntegration,
        addCollaborator,
        toggleCollaboratorPermission,
        removeCollaborator,
        updateSafetyPolicy,
        appendAuditLog,
        resetDemoState,
        computedMetrics,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) {
    throw new Error("useCareer must be used inside CareerProvider");
  }
  return ctx;
}
