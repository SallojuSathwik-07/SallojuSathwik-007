export type ModuleId =
  | "overview"
  | "discover"
  | "roadmap"
  | "learn"
  | "showcase"
  | "opportunities"
  | "identity"
  | "jobs"
  | "agent"
  | "workflows"
  | "governance"
  | "settings";

export interface StudentProfile {
  name: string;
  email: string;
  university: string;
  major: string;
  year: string;
  location: string;
  avatarUrl: string;
  northStarRole: string;
  northStarDomain: string;
  targetTimeline: string;
  headline: string;
  bio: string;
  interests: string;
  workStyle: string;
  githubUrl: string;
  linkedinUrl: string;
}

export interface DiscoveredPath {
  id: string;
  title: string;
  domain: string;
  fitRationale: string;
  dayInLife: string;
  entryCompRange: string;
  coreSkillsRequired: string[];
  missingSkills: string[];
  starterProjectIdea: string;
  first30DaysStep: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  linkedSkill: string;
  deliverable: string;
  estimatedHours: number;
  completed: boolean;
}

export interface RoadmapPhase {
  phaseNumber: number;
  title: string;
  timeframe: string;
  objective: string;
  milestones: RoadmapMilestone[];
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  currentLevel: number; // 0-100
  targetLevel: number; // 0-100
  verified: boolean;
  recommendedResource: string;
  resourceDuration: string;
}

export interface ShowcaseProject {
  id: string;
  title: string;
  tagline: string;
  problemStatement: string;
  status: "planned" | "in_progress" | "shipped";
  architectureStack: string[];
  targetSkills: string[];
  buildSteps: string[];
  completedSteps: number[];
  resumeBullet: string;
  repoUrl: string;
  demoUrl: string;
  coverImage?: string;
  featuredOnResume: boolean;
}

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  type: "Hackathon" | "Open Source" | "Fellowship" | "Competition" | "Conference";
  deadline: string;
  format: string;
  description: string;
  matchedSkills: string[];
  prizeOrOutcome: string;
  status: "exploring" | "saved" | "registered";
}

export type JobApplicationStage = "saved" | "applied" | "interviewing" | "offer";

export interface JobOpportunity {
  id: string;
  company: string;
  role: string;
  location: string;
  type: "Internship" | "New Grad" | "Co-op";
  compensation: string;
  deadline: string;
  requiredSkills: string[];
  preferredProjectType: string;
  stage: JobApplicationStage;
  notes: string;
}

export interface AgentAction {
  id: string;
  actionType:
    | "ADD_ROADMAP_MILESTONE"
    | "ADD_SKILL_TARGET"
    | "ADD_PROJECT_DRAFT"
    | "UPDATE_HEADLINE";
  label: string;
  description: string;
  payloadJson: string;
  applied?: boolean;
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  connectedInsights?: string[];
  suggestedActions?: AgentAction[];
}

export type WorkflowTriggerType = "manual" | "scheduled" | "event";

export type CareerEventName =
  | "project.shipped"
  | "skill.verified"
  | "job.interviewing"
  | "opportunity.registered";

export interface WorkflowStepDefinition {
  id: string;
  name: string;
  kind: "web_research" | "browser_action" | "synthesize" | "generate_artifact" | "approval_gate" | "sync_integration";
  description: string;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  triggerType: WorkflowTriggerType;
  scheduleCron?: string;
  eventTrigger?: CareerEventName;
  enabled: boolean;
  requiresApproval: boolean;
  targetUrl?: string;
  researchQuery?: string;
  artifactFormat?: "csv" | "slides" | "code" | "markdown";
  steps: WorkflowStepDefinition[];
  lastRunAt?: string;
}

export interface WorkflowStepTrace {
  stepId: string;
  name: string;
  kind: WorkflowStepDefinition["kind"];
  status: "pending" | "running" | "completed" | "awaiting_approval" | "failed" | "skipped";
  durationMs: number;
  inputSummary: string;
  outputSummary: string;
  error?: string;
}

export interface GeneratedArtifact {
  id: string;
  title: string;
  format: "csv" | "slides" | "code" | "markdown";
  filename: string;
  createdAt: string;
  summary: string;
  content: string;
  sources?: Array<{ title: string; uri: string }>;
}

export interface WorkflowRun {
  id: string;
  workflowId: string;
  workflowName: string;
  triggerSource: string;
  status: "running" | "awaiting_approval" | "completed" | "rejected" | "failed";
  startedAt: string;
  totalDurationMs: number;
  approvalSummary?: string;
  pendingActionPayload?: {
    type: "UPDATE_HEADLINE" | "ADD_ROADMAP_MILESTONE" | "ADD_ARTIFACT_ONLY";
    description: string;
    data: Record<string, unknown>;
  };
  artifactId?: string;
  traces: WorkflowStepTrace[];
}

export interface IntegrationConnector {
  id: string;
  name: string;
  category: "Code" | "Productivity" | "Calendar" | "Messaging";
  description: string;
  connected: boolean;
  accountHandle: string;
  lastSyncedAt: string;
  scopes: string[];
}

export type CollaboratorRole = "Owner" | "Career Advisor" | "Peer Reviewer" | "Recruiter View";

export interface CollaboratorMember {
  id: string;
  name: string;
  email: string;
  role: CollaboratorRole;
  permissions: {
    viewRoadmap: boolean;
    commentIdentity: boolean;
    approveWorkflows: boolean;
    exportData: boolean;
  };
  addedAt: string;
}

export interface SafetyPolicy {
  requireApprovalForStateWrites: boolean;
  requireApprovalForExternalWebhooks: boolean;
  allowLiveWebGrounding: boolean;
  maxStepsPerExecution: number;
  allowedDomains: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  outcome: "Allowed" | "Approved" | "Rejected" | "Blocked";
}

export interface CareerState {
  profile: StudentProfile;
  claritySummary: string;
  discoveredPaths: DiscoveredPath[];
  roadmapStrategyNote: string;
  roadmapPhases: RoadmapPhase[];
  skills: SkillItem[];
  projects: ShowcaseProject[];
  opportunities: OpportunityItem[];
  jobs: JobOpportunity[];
  agentMessages: AgentMessage[];
  workflows: WorkflowDefinition[];
  workflowRuns: WorkflowRun[];
  artifacts: GeneratedArtifact[];
  integrations: IntegrationConnector[];
  collaborators: CollaboratorMember[];
  safetyPolicy: SafetyPolicy;
  auditLogs: AuditLogEntry[];
}

