import {
  CareerState,
  DiscoveredPath,
  JobOpportunity,
  OpportunityItem,
  RoadmapPhase,
} from "../types/career";

async function parseApiResponse<T>(response: Response): Promise<T> {
  const rawText = await response.text();
  const trimmed = rawText.trim();
  const isHtml = /^<!doctype/i.test(trimmed) || /^<html/i.test(trimmed);

  if (isHtml) {
    throw new Error(
      `CareerOS API returned an HTML page instead of JSON (HTTP ${response.status}). The server may still be restarting — please click Retry in a moment.`
    );
  }

  let data: Record<string, unknown> = {};
  if (trimmed) {
    try {
      data = JSON.parse(trimmed) as Record<string, unknown>;
    } catch {
      throw new Error(
        `Unexpected server response (HTTP ${response.status}). Please try again.`
      );
    }
  }

  if (!response.ok) {
    const errMsg =
      typeof data.error === "string" && data.error.trim()
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new Error(errMsg);
  }

  return data as T;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 55000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const init: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  };

  let response = await fetchWithTimeout(url, init);
  const contentType = response.headers.get("content-type") || "";
  if (
    contentType.includes("text/html") ||
    response.status === 502 ||
    response.status === 504
  ) {
    // Brief single retry in case the preview server just finished restarting
    await new Promise((resolve) => window.setTimeout(resolve, 1200));
    response = await fetchWithTimeout(url, init);
  }

  return parseApiResponse<T>(response);
}

export interface DiscoverResponse {
  claritySummary: string;
  paths: DiscoveredPath[];
}

export interface RoadmapResponse {
  strategyNote: string;
  phases: Array<{
    phaseNumber: number;
    title: string;
    timeframe: string;
    objective: string;
    milestones: Array<{
      id: string;
      title: string;
      linkedSkill: string;
      deliverable: string;
      estimatedHours: number;
    }>;
  }>;
}

export interface QuizResponse {
  skillName: string;
  questions: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export interface ProjectBlueprintResponse {
  title: string;
  tagline: string;
  problemStatement: string;
  architectureStack: string[];
  targetSkills: string[];
  buildSteps: string[];
  resumeBulletDraft: string;
  estimatedWeeks: number;
}

export interface OpportunityPitchResponse {
  idealTeamRole: string;
  tailoredPitch: string;
  submissionAngles: string[];
  preparationChecklist: string[];
}

export interface PolishIdentityResponse {
  polishedHeadline: string;
  polishedBio: string;
  polishedProjects: Array<{
    projectId: string;
    title: string;
    polishedBullet: string;
  }>;
  recruiterNotes: string[];
}

export interface InterviewQuestionResponse {
  questionType: string;
  question: string;
  whatInterviewerLooksFor: string;
}

export interface InterviewEvalResponse {
  verdict: string;
  strengths: string[];
  improvements: string[];
  strongerSampleAnswer: string;
  followUpQuestion: string;
}

export interface AgentResponse {
  reply: string;
  connectedInsights: string[];
  suggestedActions: Array<{
    id: string;
    actionType:
      | "ADD_ROADMAP_MILESTONE"
      | "ADD_SKILL_TARGET"
      | "ADD_PROJECT_DRAFT"
      | "UPDATE_HEADLINE";
    label: string;
    description: string;
    payloadJson: string;
  }>;
}

export const careerApi = {
  discoverPaths(payload: {
    major: string;
    year: string;
    interests: string;
    currentSkills: string[];
    workStyle: string;
    goalTimeline: string;
  }) {
    return postJson<DiscoverResponse>("/api/career/discover", payload);
  },

  calibrateRoadmap(payload: {
    northStarRole: string;
    currentSkills: Array<{ name: string; currentLevel: number }>;
    shippedProjects: string[];
    targetWeeks: number;
  }): Promise<RoadmapResponse> {
    return postJson<RoadmapResponse>("/api/career/roadmap", payload);
  },

  generateSkillQuiz(payload: {
    skillName: string;
    northStarRole: string;
    currentLevel: number;
  }) {
    return postJson<QuizResponse>("/api/career/quiz", payload);
  },

  architectProject(payload: {
    northStarRole: string;
    skillGaps: string[];
    focusTheme: string;
  }) {
    return postJson<ProjectBlueprintResponse>(
      "/api/career/project-blueprint",
      payload
    );
  },

  generateOpportunityPitch(payload: {
    opportunity: OpportunityItem;
    studentProfile: CareerState["profile"];
    shippedProjects: Array<{ title: string; resumeBullet: string }>;
    skills: string[];
  }) {
    return postJson<OpportunityPitchResponse>(
      "/api/career/opportunity-pitch",
      payload
    );
  },

  polishIdentity(payload: {
    northStarRole: string;
    currentHeadline: string;
    currentBio: string;
    projects: Array<{ id: string; title: string; resumeBullet: string }>;
    skills: string[];
  }) {
    return postJson<PolishIdentityResponse>(
      "/api/career/polish-identity",
      payload
    );
  },

  generateInterviewQuestion(payload: {
    job: JobOpportunity;
    studentProfile: CareerState["profile"];
    projects: Array<{ title: string; summary: string }>;
  }) {
    return postJson<InterviewQuestionResponse>("/api/career/interview", {
      mode: "generate",
      ...payload,
    });
  },

  evaluateInterviewAnswer(payload: {
    job: JobOpportunity;
    question: string;
    candidateAnswer: string;
  }) {
    return postJson<InterviewEvalResponse>("/api/career/interview", {
      mode: "evaluate",
      ...payload,
    });
  },

  askCareerAgent(payload: {
    message: string;
    activeModule: string;
    careerSnapshot: {
      profile: CareerState["profile"];
      skills: Array<{
        name: string;
        currentLevel: number;
        targetLevel: number;
        verified: boolean;
      }>;
      roadmapProgress: {
        completed: number;
        total: number;
        nextMilestones: string[];
      };
      projects: Array<{ title: string; status: string }>;
      opportunities: Array<{ title: string; deadline: string; status: string }>;
      jobs: Array<{ company: string; role: string; stage: string }>;
      workflowsSummary?: {
        enabledAutomations: number;
        pendingApprovals: number;
        artifactsCount: number;
        connectedIntegrations: string[];
      };
    };
    history: Array<{ role: string; content: string }>;
  }) {
    return postJson<AgentResponse>("/api/career/agent", payload);
  },

  runWorkflowResearch(payload: {
    query: string;
    targetUrl?: string;
    northStarRole: string;
    allowLiveWebGrounding: boolean;
  }) {
    return postJson<{
      summaryMarkdown: string;
      sources: Array<{ title: string; uri: string }>;
    }>("/api/workflows/research", payload);
  },

  generateWorkflowArtifact(payload: {
    format: "csv" | "slides" | "code" | "markdown";
    topic: string;
    careerContext: Record<string, unknown>;
    researchSummary?: string;
  }) {
    return postJson<{
      title: string;
      filename: string;
      format: "csv" | "slides" | "code" | "markdown";
      summary: string;
      content: string;
      suggestedNextAction: {
        type: string;
        description: string;
        titleOrHeadline: string;
      };
    }>("/api/workflows/generate-artifact", payload);
  },

  async fetchGithubRepos(username: string) {
    const res = await fetchWithTimeout(
      `/api/integrations/github/${encodeURIComponent(username)}`,
      { headers: { Accept: "application/json" } },
      15000
    );
    return parseApiResponse<{
      username: string;
      repos: Array<{
        id: number;
        name: string;
        description: string;
        htmlUrl: string;
        homepage: string;
        language: string;
        stars: number;
        updatedAt: string;
      }>;
    }>(res);
  },
};

export function normalizeRoadmapPhases(
  rawPhases: RoadmapResponse["phases"]
): RoadmapPhase[] {
  return rawPhases.map((phase) => ({
    ...phase,
    milestones: phase.milestones.map((m) => ({
      ...m,
      completed: false,
    })),
  }));
}
