import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('CareerOS Backend API & AI Integration Tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('health check returns ok status and gemini configuration status without exposing keys', async () => {
    const res = await fetch("http://localhost:3000/api/health");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.status).toBe("ok");
    expect(typeof data.geminiConfigured).toBe("boolean");
    expect(typeof data.primaryModel).toBe("string");
    expect(typeof data.fallbackModel).toBe("string");
    expect(data.apiKey).toBeUndefined();
  });

  it('validates missing or empty message with 400 on agent endpoint', async () => {
    const res = await fetch("http://localhost:3000/api/career/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "   ", activeModule: "agent", careerSnapshot: {} })
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("A message prompt is required.");
  });

  it('validates career agent success response structure on /api/career-agent', async () => {
    const res = await fetch("http://localhost:3000/api/career-agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "What should I prioritize this week?", activeModule: "overview", careerSnapshot: {} })
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(typeof data.answer).toBe("string");
    expect(Array.isArray(data.recommendedActions)).toBe(true);
    expect(Array.isArray(data.relatedModules)).toBe(true);
  });

  it('validates discover career paths endpoint request handling', async () => {
    const res = await fetch("http://localhost:3000/api/career/discover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        major: "Computer Science",
        year: "Junior",
        interests: "Distributed Systems & AI",
        currentSkills: ["TypeScript", "Node.js"]
      })
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty("claritySummary");
    expect(Array.isArray(data.paths)).toBe(true);
  });

  it('validates roadmap calibration endpoint request handling', async () => {
    const res = await fetch("http://localhost:3000/api/career/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        northStarRole: "Full-Stack AI Systems Engineer",
        currentSkills: ["TypeScript"],
        targetWeeks: 16
      })
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty("strategyNote");
    expect(Array.isArray(data.phases)).toBe(true);
  });

  it('validates quiz verification endpoint request handling', async () => {
    const res = await fetch("http://localhost:3000/api/career/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skillName: "Distributed Caching",
        northStarRole: "Backend Engineer",
        currentLevel: 50
      })
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty("skillName");
    expect(Array.isArray(data.questions)).toBe(true);
  });

  it('validates project blueprint endpoint request handling', async () => {
    const res = await fetch("http://localhost:3000/api/career/project-blueprint", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        northStarRole: "Full-Stack AI Systems Engineer",
        skillGaps: ["Vector Databases"],
        focusTheme: "Distributed Caching Proxy"
      })
    });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty("title");
    expect(data).toHaveProperty("problemStatement");
    expect(Array.isArray(data.architectureStack)).toBe(true);
  });
});
