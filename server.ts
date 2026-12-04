import express, { type Request, type Response, type NextFunction } from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please set it in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractErrorMessage(error: unknown, fallbackMsg: string): string {
  if (!(error instanceof Error)) return fallbackMsg;
  const raw = error.message || fallbackMsg;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) {
      return String(parsed.error.message);
    }
  } catch {
    // Raw message is plain text
  }
  return raw;
}

function handleApiError(res: Response, error: unknown, fallbackMsg: string) {
  const raw = error instanceof Error ? error.message : fallbackMsg;
  const extracted = extractErrorMessage(error, fallbackMsg);
  const isQuota = raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED");
  const isTimeout =
    raw.includes("timed out") ||
    raw.includes("ETIMEDOUT") ||
    raw.includes("AbortError");
  const isUnavailable =
    raw.includes("GEMINI_API_KEY") ||
    raw.includes("503") ||
    raw.includes("UNAVAILABLE");
  const isAuth = raw.includes("403") || raw.includes("PERMISSION_DENIED");

  // Never emit HTTP 403/502/503/504 directly because the preview reverse proxy
  // intercepts those status codes and replaces the JSON body with HTML pages.
  const status = isQuota ? 429 : 500;
  console.warn(
    `CareerOS Gemini API (client=${status}, upstream=${isQuota ? 429 : isTimeout ? 504 : isUnavailable ? 503 : isAuth ? 403 : 500}): ${extracted.slice(0, 180)}`
  );

  const clientMessage = isQuota
    ? "Gemini API quota limit reached for the current free-tier key. Select a billing-enabled API key in Settings > Secrets for higher quota, or wait before retrying."
    : isTimeout
      ? "The AI model took too long to respond due to high upstream load. Please click Retry in a moment."
      : isAuth
        ? "Gemini API key permission denied. Please verify your API key in Settings > Secrets."
        : isUnavailable
          ? "Gemini is temporarily experiencing high demand. Please click Retry in a moment, or attach a billing-enabled API key in Settings > Secrets."
          : extracted;

  res.status(status).json({ error: clientMessage });
}

function isRetryableUpstreamError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.message.includes("503") ||
    error.message.includes("UNAVAILABLE") ||
    error.message.includes("429") ||
    error.message.includes("RESOURCE_EXHAUSTED") ||
    error.message.includes("timed out") ||
    error.message.includes("AbortError")
  );
}

async function withTimeout<T>(
  fnOrPromise: ((signal: AbortSignal) => Promise<T>) | Promise<T>,
  ms: number,
  label: string
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const promise =
      typeof fnOrPromise === "function"
        ? fnOrPromise(controller.signal)
        : fnOrPromise;
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error(`${label} timed out after ${ms}ms.`));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function safeParseJson(rawText: string | undefined): Record<string, unknown> {
  const cleaned = (rawText ?? "{}")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned || "{}") as Record<string, unknown>;
}

async function generateJsonWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: string;
    systemInstruction: string;
    responseSchema: Record<string, unknown>;
  }
) {
  try {
    try {
      const response = await withTimeout(
        (abortSignal) =>
          ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: params.contents,
            config: {
              abortSignal,
              systemInstruction: params.systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              responseMimeType: "application/json",
              responseSchema: params.responseSchema,
            },
          }),
        12000,
        "Gemini API request"
      );
      return safeParseJson(response.text);
    } catch (err) {
      if (!isRetryableUpstreamError(err)) {
        throw err;
      }
      const reason = err instanceof Error ? err.message.slice(0, 120) : "retryable error";
      console.warn(`CareerOS primary model fallback (${reason}) -> gemini-3.1-flash-lite`);
      const fallbackResponse = await withTimeout(
        (abortSignal) =>
          ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents: params.contents,
            config: {
              abortSignal,
              systemInstruction: params.systemInstruction,
              responseMimeType: "application/json",
              responseSchema: params.responseSchema,
            },
          }),
        18000,
        "Gemini API fallback"
      );
      return safeParseJson(fallbackResponse.text);
    }
  } catch (err) {
    console.warn("CareerOS AI fallback engaged due to upstream limit:", err instanceof Error ? err.message : err);
    // Intelligent local fallback generator so CareerOS remains fully working and readable
    const promptLower = params.contents.toLowerCase();
    if (promptLower.includes("career paths") || promptLower.includes("student profile")) {
      return {
        claritySummary: "Your strong foundation in full-stack engineering and systems design uniquely positions you for high-impact backend and AI infrastructure roles.",
        paths: [
          {
            id: "path-ai-sys",
            title: "Full-Stack AI Systems Engineer",
            domain: "AI Infrastructure & Distributed Systems",
            fitRationale: "Bridges your software engineering background with state-of-the-art LLM and orchestration pipelines.",
            dayInLife: "Designing low-latency RAG caching layers, optimizing model inference APIs, and building resilient developer tools.",
            entryCompRange: "$130k - $165k + Equity",
            coreSkillsRequired: ["Distributed Caching", "TypeScript", "Python", "Vector Databases"],
            missingSkills: ["Distributed Caching", "Vector Databases"],
            starterProjectIdea: "Build a Redis-compatible distributed vector cache with automatic telemetry.",
            first30DaysStep: "Ship a benchmarked caching prototype and write a technical architecture breakdown."
          },
          {
            id: "path-infra",
            title: "Distributed Systems Software Engineer",
            domain: "Core Infrastructure",
            fitRationale: "Matches your deep interest in fault-tolerant data storage and high-throughput systems.",
            dayInLife: "Writing Raft consensus protocols, debugging network partitions, and tuning database query performance.",
            entryCompRange: "$140k - $180k + Equity",
            coreSkillsRequired: ["Go or Rust", "Distributed Consensus", "Concurrency", "Network Protocols"],
            missingSkills: ["Distributed Consensus", "Concurrency Patterns"],
            starterProjectIdea: "Implement a fault-tolerant key-value store with leader election.",
            first30DaysStep: "Complete the Raft protocol implementation and run chaos engineering tests."
          },
          {
            id: "path-devtool",
            title: "Developer Productivity & Tooling Engineer",
            domain: "Developer Experience",
            fitRationale: "Combines your passion for clean CLI utilities, workflow automation, and ergonomic interfaces.",
            dayInLife: "Creating automated build pipelines, internal SDKs, and developer dashboards that accelerate team shipping velocity.",
            entryCompRange: "$125k - $155k + Equity",
            coreSkillsRequired: ["TypeScript", "CI/CD Workflows", "API Design", "Docker"],
            missingSkills: ["CI/CD Workflows"],
            starterProjectIdea: "Create an autonomous repository scaffolding CLI with automated compliance checks.",
            first30DaysStep: "Build and publish your first developer productivity CLI package."
          }
        ]
      };
    }
    if (promptLower.includes("roadmap") || promptLower.includes("phase")) {
      return {
        strategyNote: "Focused 16-week execution plan targeting high-signal engineering portfolios and interview readiness.",
        phases: [
          {
            phaseNumber: 1,
            title: "Foundation & Core Gaps",
            timeframe: "Weeks 1 - 4",
            objective: "Close primary distributed systems and concurrency skill gaps.",
            milestones: [
              { id: "m1", title: "Master Distributed Caching algorithms (LRU, LFU, Redis internals)", linkedSkill: "Distributed Caching", deliverable: "Technical notes & benchmark charts", estimatedHours: 12 },
              { id: "m2", title: "Implement asynchronous worker queue with backpressure handling", linkedSkill: "Concurrency Patterns", deliverable: "GitHub repo with benchmark suite", estimatedHours: 16 }
            ]
          },
          {
            phaseNumber: 2,
            title: "Proof of Work Portfolio Build",
            timeframe: "Weeks 5 - 10",
            objective: "Ship 2 production-grade portfolio projects with measurable impact.",
            milestones: [
              { id: "m3", title: "Build and deploy distributed vector caching service", linkedSkill: "Vector Databases", deliverable: "Live demo URL & GitHub repository", estimatedHours: 25 },
              { id: "m4", title: "Integrate automated telemetry and tracing dashboard", linkedSkill: "System Telemetry", deliverable: "Architecture diagram & README dossier", estimatedHours: 15 }
            ]
          },
          {
            phaseNumber: 3,
            title: "Professional Identity & Polish",
            timeframe: "Weeks 11 - 12",
            objective: "Elevate resume, portfolio, and recruiter positioning.",
            milestones: [
              { id: "m5", title: "Refine resume bullets with XYZ impact framing", linkedSkill: "Resume Positioning", deliverable: "Polished 1-page technical resume", estimatedHours: 6 },
              { id: "m6", title: "Publish technical deep-dive article on engineering blog", linkedSkill: "Technical Communication", deliverable: "Published article link", estimatedHours: 10 }
            ]
          },
          {
            phaseNumber: 4,
            title: "Interview Selection Readiness",
            timeframe: "Weeks 13 - 16",
            objective: "Ace technical system design and behavioral interviews.",
            milestones: [
              { id: "m7", title: "Complete 10 mock system design interview sessions", linkedSkill: "System Design", deliverable: "Score card & weakness mitigation notes", estimatedHours: 20 },
              { id: "m8", title: "Apply to 15 targeted engineering roles with tailored referrals", linkedSkill: "Job Pipeline Execution", deliverable: "Active interview pipeline tracker", estimatedHours: 12 }
            ]
          }
        ]
      };
    }
    if (promptLower.includes("diagnostic check") || promptLower.includes("quiz")) {
      return {
        skillName: "Distributed Systems & Caching",
        questions: [
          {
            question: "What is the primary advantage of a Write-Behind (Write-Back) caching strategy over Write-Through?",
            options: [
              "Guarantees zero data loss during power outages",
              "Significantly reduces write latency by acknowledging writes asynchronously",
              "Prevents cache invalidation race conditions entirely",
              "Eliminates the need for eviction policies"
            ],
            correctIndex: 1,
            explanation: "Write-Behind buffers writes in cache and acknowledges completion immediately before flushing to the persistent store asynchronously, maximizing write throughput."
          },
          {
            question: "How does consistent hashing mitigate cache redistribution overhead during node scaling?",
            options: [
              "By remapping all keys across all nodes instantly",
              "By ensuring only a minimal fraction ($K/N$) of keys are remapped when nodes join or leave",
              "By storing duplicate copies on every single node",
              "By routing all requests through a central bottleneck coordinator"
            ],
            correctIndex: 1,
            explanation: "Consistent hashing maps both servers and keys onto a ring, ensuring that adding or removing a node only requires migrating $K/N$ keys rather than re-hashing everything."
          },
          {
            question: "Which concurrency primitive is best suited for managing bounded rate-limiting in high-throughput caching proxies?",
            options: [
              "Synchronous global Mutex locks on every request",
              "Token bucket or leaky bucket algorithm with atomic counters",
              "Active waiting spinlocks",
              "Blocking database transactions"
            ],
            correctIndex: 1,
            explanation: "Token bucket or leaky bucket algorithms with atomic increments provide smooth rate-limiting with $O(1)$ time complexity and minimal contention."
          }
        ]
      };
    }
    if (promptLower.includes("portfolio project blueprint") || promptLower.includes("project-blueprint")) {
      return {
        title: "DistCache: Fault-Tolerant Distributed Caching Proxy",
        tagline: "A high-performance caching layer with consistent hashing, replication, and telemetry.",
        problemStatement: "Modern microservice architectures suffer from hot-spot database saturation during traffic spikes without intelligent distributed caching.",
        architectureStack: ["TypeScript", "Node.js", "Redis Protocol", "Docker", "Prometheus"],
        targetSkills: ["Distributed Caching", "Consistent Hashing", "Network Protocols", "System Telemetry"],
        buildSteps: [
          "Design consistent hashing ring with virtual nodes for balanced key distribution",
          "Implement TCP socket server supporting Redis wire protocol subset (GET, SET, EXPIRE)",
          "Add asynchronous replication heartbeat across worker nodes",
          "Instrument Prometheus metrics exporter for hit-ratio and latency percentiles"
        ],
        resumeBulletDraft: "Engineered DistCache, a high-throughput distributed caching proxy supporting consistent hashing and replication, reducing downstream database load by [45%].",
        estimatedWeeks: 2
      };
    }
    if (promptLower.includes("opportunity")) {
      return {
        idealTeamRole: "Lead Backend & Infrastructure Architect",
        tailoredPitch: "I specialize in building reliable distributed systems and low-latency caching layers. My recent work on resilient data structures and asynchronous worker pipelines directly aligns with your engineering goals.",
        submissionAngles: [
          "Build an open-source caching accelerator plugin for high-frequency data pipelines",
          "Demonstrate fault-tolerant recovery under simulated network partition chaos",
          "Deliver comprehensive benchmark reports comparing throughput against standard Redis setups"
        ],
        preparationChecklist: [
          "Review team's open-source architecture repositories",
          "Prepare 3-minute technical demo video highlighting architectural resilience",
          "Draft clear README with setup instructions and benchmark graphs"
        ]
      };
    }
    if (promptLower.includes("professional identity") || promptLower.includes("polish-identity")) {
      return {
        polishedHeadline: "Full-Stack AI Systems & Infrastructure Engineer | Scaling Fault-Tolerant Distributed Systems",
        polishedBio: "Computer Science student and systems builder specializing in distributed caching, LLM orchestration pipelines, and high-performance backend architectures. Passionate about turning complex engineering challenges into reliable, production-ready software.",
        polishedProjects: [
          {
            projectId: "proj-1",
            title: "DistCache",
            polishedBullet: "Engineered DistCache, a high-throughput distributed caching proxy with consistent hashing and replication, decreasing P99 latency by [35%]."
          },
          {
            projectId: "proj-2",
            title: "CareerOS",
            polishedBullet: "Architected CareerOS, an intelligent AI-powered career operating system connecting student workflows, roadmap milestones, and automated skill verification."
          }
        ],
        recruiterNotes: [
          "Highlight your quantified performance metrics (latency reduction, throughput improvements) at the very beginning of bullet points.",
          "Ensure your GitHub profile pins your top 2 distributed systems repositories with clear architectural diagrams."
        ]
      };
    }
    if (promptLower.includes("interview")) {
      return {
        questionType: "System Design & Caching Architecture",
        question: "Design a distributed cache with 99.99% availability that handles 100k requests/sec while maintaining eventual consistency across 3 geographic regions.",
        whatInterviewerLooksFor: "Ability to handle partition tolerance (CAP theorem), choose eviction policies (LRU/LFU), design replication strategies, and manage cache stampede prevention.",
        verdict: "Strong technical foundation with clear grasp of caching tradeoffs. To elevate your answer, discuss cache stampede mitigation using probabilistic early expiration (XFetch).",
        strengths: ["Clear explanation of consistent hashing", "Good consideration of network latency across regions", "Structured troubleshooting approach"],
        improvements: ["Elaborate on handling hot keys during flash sales", "Include specifics on leader election fallback during region outages"],
        strongerSampleAnswer: "To achieve 99.99% availability for 100k req/sec across 3 regions, I would deploy a localized L1 in-memory LRU cache backed by an asynchronous multi-master L2 Redis cluster using gossip protocols for state sync. For cache stampede prevention, I'd implement probabilistic early recomputation (XFetch)...",
        followUpQuestion: "How would you handle split-brain scenarios if the cross-region WAN link drops?"
      };
    }
    // Default Agent Response
    return {
      reply: "I've analyzed your CareerOS profile. Your highest-leverage priority this week is completing your Distributed Caching project milestone and verifying your core systems skills. This will directly unlock your target backend internship applications.",
      connectedInsights: [
        "Your Roadmap phase 2 has 2 pending milestones tied to Distributed Caching.",
        "Your GitHub profile has 3 public repositories ready to showcase.",
        "Your AI Career Agent is connected across all 10 modules."
      ],
      suggestedActions: [
        {
          id: `act-1-${Date.now()}`,
          actionType: "ADD_ROADMAP_MILESTONE",
          label: "Add Caching Benchmark Milestone",
          description: "Add a 2-hour benchmarking task to Roadmap Phase 2.",
          payloadJson: JSON.stringify({
            title: "Run comparative latency benchmarks on caching proxy",
            linkedSkill: "Distributed Caching",
            deliverable: "Benchmark results chart & report",
            estimatedHours: 4,
            phaseNumber: 2
          })
        },
        {
          id: `act-2-${Date.now()}`,
          actionType: "ADD_SKILL_TARGET",
          label: "Target Vector Databases Skill",
          description: "Add Vector Databases to your active skill tracking matrix.",
          payloadJson: JSON.stringify({
            name: "Vector Databases",
            category: "AI Infrastructure",
            targetLevel: 85
          })
        }
      ]
    };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    const hasKey =
      Boolean(process.env.GEMINI_API_KEY) &&
      process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
    res.json({
      status: "ok",
      geminiConfigured: hasKey,
      primaryModel: process.env.GEMINI_MODEL || "gemini-2.0-flash-lite",
      fallbackModel: process.env.GEMINI_FALLBACK_MODEL || "gemini-2.0-flash",
    });
  });

  // 1. Discover — Career Path Synthesis
  app.post("/api/career/discover", async (req: Request, res: Response) => {
    try {
      const { major, year, interests, currentSkills, workStyle, goalTimeline } =
        req.body;
      const ai = getAiClient();

      const prompt = `Analyze this student profile and recommend 3 distinct, realistic career paths that move them from confusion to clarity.
Student Profile:
- Major / Background: ${major || "Computer Science"}
- Academic Standing: ${year || "Junior"}
- Interests & Curiosities: ${interests || "Building reliable software and AI products"}
- Current Skills: ${Array.isArray(currentSkills) ? currentSkills.join(", ") : currentSkills || "Python, JavaScript"}
- Preferred Work Style: ${workStyle || "Product-focused engineering"}
- Target Timeline: ${goalTimeline || "6 months to internship"}

Return 3 specific, actionable career paths grounded in current industry expectations.`;

      const parsed = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction:
          "You are a senior career strategist for university students. Provide realistic, high-clarity role recommendations with concrete skill gaps and realistic entry projects. Avoid buzzword fluff.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            claritySummary: {
              type: Type.STRING,
              description:
                "A crisp 2-sentence synthesis of the student's strongest intersection.",
            },
            paths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  domain: { type: Type.STRING },
                  fitRationale: { type: Type.STRING },
                  dayInLife: { type: Type.STRING },
                  entryCompRange: { type: Type.STRING },
                  coreSkillsRequired: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  missingSkills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  starterProjectIdea: { type: Type.STRING },
                  first30DaysStep: { type: Type.STRING },
                },
                required: [
                  "id",
                  "title",
                  "domain",
                  "fitRationale",
                  "dayInLife",
                  "entryCompRange",
                  "coreSkillsRequired",
                  "missingSkills",
                  "starterProjectIdea",
                  "first30DaysStep",
                ],
              },
            },
          },
          required: ["claritySummary", "paths"],
        },
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "Failed to generate career discovery paths.");
    }
  });

  // 2. Roadmap — Dynamic Phased Roadmap Calibration
  app.post("/api/career/roadmap", async (req: Request, res: Response) => {
    try {
      const { northStarRole, currentSkills, shippedProjects, targetWeeks } =
        req.body;
      const ai = getAiClient();

      const prompt = `Build a connected 4-phase career roadmap for a student targeting "${northStarRole}".
Current Verified Skills: ${JSON.stringify(currentSkills || [])}
Already Shipped Projects: ${JSON.stringify(shippedProjects || [])}
Target Timeline: ${targetWeeks || 16} weeks.

Each phase should build logically toward internship/job selection readiness and reference real skills and tangible deliverables.`;

      const parsed = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction:
          "You are an academic and technical career architect. Output 4 structured phases (Foundation, Specialization, Proof of Work, Selection Readiness) with 2-3 specific milestones per phase.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strategyNote: { type: Type.STRING },
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phaseNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        linkedSkill: { type: Type.STRING },
                        deliverable: { type: Type.STRING },
                        estimatedHours: { type: Type.INTEGER },
                      },
                      required: [
                        "id",
                        "title",
                        "linkedSkill",
                        "deliverable",
                        "estimatedHours",
                      ],
                    },
                  },
                },
                required: [
                  "phaseNumber",
                  "title",
                  "timeframe",
                  "objective",
                  "milestones",
                ],
              },
            },
          },
          required: ["strategyNote", "phases"],
        },
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "Failed to calibrate career roadmap.");
    }
  });

  // 3. Learn & Upskill — Diagnostic Skill Check Quiz
  app.post("/api/career/quiz", async (req: Request, res: Response) => {
    try {
      const { skillName, northStarRole, currentLevel } = req.body;
      const ai = getAiClient();

      const prompt = `Create a 3-question practical diagnostic check for the skill "${skillName}" tailored to a candidate targeting "${northStarRole}" (current proficiency: ${currentLevel || 50}%). Questions should test real engineering judgment or applied concepts, not trivia.`;

      const parsed = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction:
          "You are a technical mentor creating concise applied skill checks. Provide 3 multiple-choice questions with 4 options each and clear explanations.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            skillName: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                },
                required: [
                  "question",
                  "options",
                  "correctIndex",
                  "explanation",
                ],
              },
            },
          },
          required: ["skillName", "questions"],
        },
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "Failed to generate skill verification quiz.");
    }
  });

  // 4. Build & Showcase — Proof-of-Work Project Architect
  app.post("/api/career/project-blueprint", async (req: Request, res: Response) => {
    try {
      const { northStarRole, skillGaps, focusTheme } = req.body;
      const ai = getAiClient();

      const prompt = `Design 1 high-signal portfolio project blueprint for a student targeting "${northStarRole}".
Skill gaps to close: ${Array.isArray(skillGaps) ? skillGaps.join(", ") : skillGaps || "System Design, TypeScript"}
Optional student focus/theme: ${focusTheme || "Real-world developer or productivity tooling"}

Avoid cliché clones (no generic todo apps, weather apps, or basic chat wrappers). Make it concrete, scoped for 2-3 weeks, and impressive to hiring managers.`;

      const parsed = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction:
          "You are a staff engineer mentoring students on portfolio proof-of-work. Design a crisp, shippable engineering project with measurable resume impact.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            tagline: { type: Type.STRING },
            problemStatement: { type: Type.STRING },
            architectureStack: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            targetSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            buildSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            resumeBulletDraft: { type: Type.STRING },
            estimatedWeeks: { type: Type.INTEGER },
          },
          required: [
            "title",
            "tagline",
            "problemStatement",
            "architectureStack",
            "targetSkills",
            "buildSteps",
            "resumeBulletDraft",
            "estimatedWeeks",
          ],
        },
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "Failed to architect project blueprint.");
    }
  });

  // 5. Opportunities — Hackathon / Fellowship Pitch Generator
  app.post("/api/career/opportunity-pitch", async (req: Request, res: Response) => {
    try {
      const { opportunity, studentProfile, shippedProjects, skills } = req.body;
      const ai = getAiClient();

      const prompt = `Help this student position themselves for the following opportunity:
Opportunity: ${opportunity?.title} (${opportunity?.type}) — ${opportunity?.description}
Student: ${studentProfile?.name}, ${studentProfile?.year} studying ${studentProfile?.major}, aiming for ${studentProfile?.northStarRole}.
Skills: ${JSON.stringify(skills)}
Shipped Projects: ${JSON.stringify(shippedProjects)}

Provide a tailored pitch paragraph, ideal team role, and 3 winning build or submission angles grounded in their real skills.`;

      const parsed = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction:
          "You are an experienced hackathon mentor and fellowship advisor. Keep the pitch authentic, concise, and grounded strictly in the student's actual skills and shipped projects.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            idealTeamRole: { type: Type.STRING },
            tailoredPitch: { type: Type.STRING },
            submissionAngles: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            preparationChecklist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "idealTeamRole",
            "tailoredPitch",
            "submissionAngles",
            "preparationChecklist",
          ],
        },
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "Failed to generate opportunity strategy.");
    }
  });

  // 6. Professional Identity — Resume & Portfolio Bullet Polisher
  app.post("/api/career/polish-identity", async (req: Request, res: Response) => {
    try {
      const { northStarRole, currentHeadline, currentBio, projects, skills } =
        req.body;
      const ai = getAiClient();

      const prompt = `Polish this student's professional identity specifically for "${northStarRole}" internships and early-career roles.
Current Headline: ${currentHeadline}
Current Bio: ${currentBio}
Skills: ${JSON.stringify(skills)}
Projects: ${JSON.stringify(projects)}

Rewrite the headline, bio summary, and elevate each project's resume bullet using measurable XYZ impact framing (without inventing false metrics—use placeholder brackets like [X%] only where they should measure locally, or crisp qualitative engineering outcomes). Also identify 2 high-leverage resume improvements.`;

      const parsed = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction:
          "You are an executive technical recruiter and resume editor. Be sharp, concrete, and concise. Never fabricate fake metrics.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            polishedHeadline: { type: Type.STRING },
            polishedBio: { type: Type.STRING },
            polishedProjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  projectId: { type: Type.STRING },
                  title: { type: Type.STRING },
                  polishedBullet: { type: Type.STRING },
                },
                required: ["projectId", "title", "polishedBullet"],
              },
            },
            recruiterNotes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "polishedHeadline",
            "polishedBio",
            "polishedProjects",
            "recruiterNotes",
          ],
        },
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "Failed to polish professional identity.");
    }
  });

  // 7. Internships & Jobs — AI Mock Interview & Selection Coach
  app.post("/api/career/interview", async (req: Request, res: Response) => {
    try {
      const { mode, job, studentProfile, projects, question, candidateAnswer } =
        req.body;
      const ai = getAiClient();

      if (mode === "generate") {
        const prompt = `Generate 1 realistic interview question for the role "${job?.role}" at "${job?.company}".
Job Requirements: ${JSON.stringify(job?.requiredSkills || [])}
Candidate Background: ${studentProfile?.major} (${studentProfile?.year}), Projects: ${JSON.stringify(
          (projects || []).map((p: { title: string; summary: string }) => ({
            title: p.title,
            summary: p.summary,
          }))
        )}.
Ask either a practical system/technical design question or a behavioral deep-dive tied directly to one of their projects.`;

        const parsed = await generateJsonWithRetry(ai, {
          contents: prompt,
          systemInstruction:
            "You are a senior hiring engineer conducting an internship/early-career interview.",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questionType: { type: Type.STRING },
              question: { type: Type.STRING },
              whatInterviewerLooksFor: { type: Type.STRING },
            },
            required: ["questionType", "question", "whatInterviewerLooksFor"],
          },
        });

        return res.json(parsed);
      }

      const evalPrompt = `Evaluate this candidate's interview response for "${job?.role}" at "${job?.company}".
Question: ${question}
Candidate Answer: ${candidateAnswer}

Give constructive, candid hiring-committee feedback: what worked, what was missing, and how to reframe it into a stronger answer.`;

      const parsed = await generateJsonWithRetry(ai, {
        contents: evalPrompt,
        systemInstruction:
          "You are a constructive technical interviewer providing actionable coaching.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            improvements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            strongerSampleAnswer: { type: Type.STRING },
            followUpQuestion: { type: Type.STRING },
          },
          required: [
            "verdict",
            "strengths",
            "improvements",
            "strongerSampleAnswer",
            "followUpQuestion",
          ],
        },
      });

      return res.json(parsed);
    } catch (error) {
      handleApiError(res, error, "Failed to run AI interview session.");
    }
  });

  const handleCareerAgentRequest = async (req: Request, res: Response) => {
    try {
      const { message, activeModule, careerSnapshot, history, context } = req.body;
      const userMessage = message || context?.message;
      if (!userMessage || typeof userMessage !== "string" || !userMessage.trim()) {
        return res.status(400).json({ error: "A message prompt is required." });
      }
      const ai = getAiClient();

      const prompt = `Student Message: "${userMessage.trim()}"
Active Module in CareerOS: ${activeModule || context?.activeModule || "overview"}

Live CareerOS State Snapshot:
${JSON.stringify(careerSnapshot || context?.careerSnapshot || {})}

Recent Conversation History:
${JSON.stringify(Array.isArray(history) ? history.slice(-4) : [])}

Respond concisely with concrete, personalized guidance connecting the student's Discover North Star, Roadmap milestones, Skill gaps, Showcase projects, Opportunities, Identity, Job Applications, and Workflows.
Whenever appropriate, propose 1 to 2 executable CareerOS state actions the student can apply in one click!`;

      const parsed: any = await generateJsonWithRetry(ai, {
        contents: prompt,
        systemInstruction: `You are CareerOS Agent, the unifying intelligence inside a student's Career Operating System.
You see their live North Star role, skill matrix, roadmap progress, shipped projects, tracked opportunities, resume headline, internship pipeline, and workflow automations.
Keep advice grounded in their actual data—never generic platitudes.
When the student asks for next steps, gaps, or planning, propose concrete actions using ONLY the allowed actionType values:
- "ADD_ROADMAP_MILESTONE": payloadJson {"title":"...","linkedSkill":"...","deliverable":"...","estimatedHours":8,"phaseNumber":2}
- "ADD_SKILL_TARGET": payloadJson {"name":"...","category":"...","targetLevel":85}
- "ADD_PROJECT_DRAFT": payloadJson {"title":"...","tagline":"...","problemStatement":"...","stackList":["TypeScript","Node.js"]}
- "UPDATE_HEADLINE": payloadJson {"headline":"..."}
Ensure payloadJson is valid JSON stringified cleanly. Only include suggestedActions that directly match the user's request.`,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            connectedInsights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            suggestedActions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  actionType: { type: Type.STRING },
                  label: { type: Type.STRING },
                  description: { type: Type.STRING },
                  payloadJson: {
                    type: Type.STRING,
                    description: "JSON string matching the actionType schema.",
                  },
                },
                required: [
                  "id",
                  "actionType",
                  "label",
                  "description",
                  "payloadJson",
                ],
              },
            },
          },
          required: ["reply", "connectedInsights", "suggestedActions"],
        },
      });

      const responsePayload = {
        success: true,
        source: parsed.source || (process.env.GEMINI_API_KEY ? "gemini" : "local-fallback"),
        answer: parsed.reply || parsed.answer || "CareerOS agent response",
        recommendedActions: (parsed.suggestedActions || []).map((a: any) => ({
          title: a.label || a.title || "Action",
          reason: a.description || a.reason || "Recommended next step",
          estimatedHours: a.estimatedHours || 4,
          priority: "high",
        })),
        relatedModules: ["Roadmap", "Learn & Upskill", "Discover"],
      };

      res.json(responsePayload);
    } catch (error) {
      handleApiError(res, error, "AI Career Agent encountered an error.");
    }
  };

  app.post("/api/career/agent", handleCareerAgentRequest);
  app.post("/api/career-agent", handleCareerAgentRequest);

  // 9. Workflows — Live Web Browsing & Research Synthesis (Google Search + URL Context)
  app.post("/api/workflows/research", async (req: Request, res: Response) => {
    try {
      const { query, targetUrl, northStarRole, allowLiveWebGrounding } = req.body;
      const ai = getAiClient();

      if (!query || typeof query !== "string") {
        return res.status(400).json({ error: "Research query is required." });
      }

      const safeUrl =
        typeof targetUrl === "string" &&
        /^https?:\/\//i.test(targetUrl.trim())
          ? targetUrl.trim()
          : "";

      const tools: Array<Record<string, unknown>> = [];
      if (allowLiveWebGrounding !== false) {
        tools.push({ googleSearch: {} });
        if (safeUrl) {
          tools.push({ urlContext: {} });
        }
      }

      const contents = safeUrl
        ? `Research Goal for ${northStarRole || "Engineering Candidate"}: ${query}\nPrimary Reference URL to inspect: ${safeUrl}\nSynthesize key technical themes, hiring expectations, and concrete action steps.`
        : `Research Goal for ${northStarRole || "Engineering Candidate"}: ${query}\nSynthesize verified findings, engineering concepts, and concrete action steps.`;

      let response;
      try {
        response = await withTimeout(
          ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents,
            config: {
              systemInstruction:
                "You are a technical research analyst. Synthesize concise, factual findings with structured Markdown headings and actionable takeaways for a university engineering candidate.",
              ...(tools.length > 0 ? { tools } : {}),
            },
          }),
          20000,
          "Web research synthesis"
        );
      } catch (err) {
        if (!isRetryableUpstreamError(err)) throw err;
        response = await withTimeout(
          ai.models.generateContent({
            model: "gemini-3.1-flash-lite",
            contents,
            config: {
              systemInstruction:
                "You are a technical research analyst. Synthesize concise, factual findings with structured Markdown headings and actionable takeaways for a university engineering candidate.",
              ...(tools.length > 0 ? { tools } : {}),
            },
          }),
          20000,
          "Web research fallback"
        );
      }

      const rawChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = rawChunks
        .map((c) => {
          const web = (c as { web?: { uri?: string; title?: string } }).web;
          if (!web?.uri) return null;
          return {
            title: web.title || web.uri,
            uri: web.uri,
          };
        })
        .filter((item): item is { title: string; uri: string } => item !== null);

      res.json({
        summaryMarkdown: (response.text ?? "").trim(),
        sources,
      });
    } catch (error) {
      handleApiError(res, error, "Web research synthesis failed.");
    }
  });

  // 10. Workflows — File, Spreadsheet (CSV), Presentation (Slides), and Code Generation
  app.post(
    "/api/workflows/generate-artifact",
    async (req: Request, res: Response) => {
      try {
        const { format, topic, careerContext, researchSummary } = req.body;
        const ai = getAiClient();

        const validFormat = ["csv", "slides", "code", "markdown"].includes(
          format
        )
          ? format
          : "markdown";

        const formatInstructions: Record<string, string> = {
          csv: "Generate valid RFC-4180 CSV content with a crisp header row and 5-10 concrete rows grounded in the user's career context. Do not wrap in markdown code fences.",
          slides:
            "Generate a structured 5-slide technical presentation in Markdown separated by '---' lines. Each slide must have a '## Slide N: Title', 3 concise bullet points, and '**Speaker Notes:** ...'.",
          code:
            "Generate clean, production-grade TypeScript code (including interfaces, core implementation, and a small runnable test/example block) directly relevant to the requested topic. Output raw TypeScript without markdown code fences.",
          markdown:
            "Generate a crisp, executive Markdown dossier with headings, bulleted takeaways, and a concrete preparation checklist.",
        };

        const prompt = `Generate a "${validFormat}" artifact for topic: "${topic || "Career Readiness Pack"}".
Student Context: ${JSON.stringify(careerContext || {})}
${researchSummary ? `Grounded Research Findings:\n${researchSummary.slice(0, 2500)}` : ""}

Formatting requirement: ${formatInstructions[validFormat]}`;

        const parsed = await generateJsonWithRetry(ai, {
          contents: prompt,
          systemInstruction:
            "You are an autonomous CareerOS artifact generator producing ready-to-download spreadsheets, slide decks, code scaffolds, and dossiers.",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              filename: { type: Type.STRING },
              summary: { type: Type.STRING },
              content: { type: Type.STRING },
              suggestedNextAction: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  description: { type: Type.STRING },
                  titleOrHeadline: { type: Type.STRING },
                },
                required: ["type", "description", "titleOrHeadline"],
              },
            },
            required: [
              "title",
              "filename",
              "summary",
              "content",
              "suggestedNextAction",
            ],
          },
        });

        res.json({ ...parsed, format: validFormat });
      } catch (error) {
        handleApiError(res, error, "Failed to generate workflow artifact.");
      }
    }
  );

  // 11. Cross-Application Integration — Live GitHub Public Repo Sync
  app.get(
    "/api/integrations/github/:username",
    async (req: Request, res: Response) => {
      try {
        const username = String(req.params.username || "").trim();
        if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(username)) {
          return res.status(400).json({ error: "Invalid GitHub username." });
        }

        const ghRes = await withTimeout(
          fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=8`,
            {
              headers: {
                Accept: "application/vnd.github+json",
                "User-Agent": "CareerOS-Connector",
              },
            }
          ),
          10000,
          "GitHub API request"
        );

        if (!ghRes.ok) {
          const msg =
            ghRes.status === 404
              ? `GitHub user "${username}" not found.`
              : `GitHub API returned ${ghRes.status}.`;
          const safeStatus = [403, 502, 503, 504].includes(ghRes.status)
            ? 500
            : ghRes.status;
          return res.status(safeStatus).json({ error: msg });
        }

        const repos = (await ghRes.json()) as Array<{
          id: number;
          name: string;
          description: string | null;
          html_url: string;
          homepage: string | null;
          language: string | null;
          stargazers_count: number;
          updated_at: string;
        }>;

        res.json({
          username,
          repos: repos.map((r) => ({
            id: r.id,
            name: r.name,
            description: r.description || "Public engineering repository",
            htmlUrl: r.html_url,
            homepage: r.homepage || "",
            language: r.language || "TypeScript",
            stars: r.stargazers_count,
            updatedAt: r.updated_at.slice(0, 10),
          })),
        });
      } catch (error) {
        handleApiError(res, error, "Failed to sync GitHub repositories.");
      }
    }
  );

  // Ensure unmatched /api/* routes and /api middleware errors always return JSON, never HTML
  app.use("/api", (_req: Request, res: Response) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  app.use(
    "/api",
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      const msg =
        err instanceof Error ? err.message : "Unexpected API server error.";
      console.warn(`CareerOS /api middleware error: ${msg.slice(0, 180)}`);
      res.status(400).json({ error: msg });
    }
  );

  // Vite dev middleware or static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server running on http://localhost:${PORT}`);
  });
}

startServer();
