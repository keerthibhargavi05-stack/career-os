import { CareerWorkspaceState } from '../types';

export const STORAGE_KEY = 'careergrow_ai_workspace_v1';

export const INITIAL_WORKSPACE_STATE: CareerWorkspaceState = {
  profile: {
    fullName: 'Maya Lin',
    currentRole: 'Senior Frontend Engineer',
    targetRole: 'Staff Product Engineer',
    yearsExperience: '6 years',
    targetContext: 'Series B–D developer tools or AI-native product teams',
    weeklyHours: 6,
    skillsSummary:
      'TypeScript, React, design systems, performance optimization, cross-functional product scoping, mentoring junior engineers',
    careerThesis:
      'Bridge deep UI architecture craft with end-to-end product systems ownership and technical multiplication across teams.',
  },
  roadmap: {
    generatedAt: '2026-12-01',
    targetRole: 'Staff Product Engineer',
    executiveDiagnosis:
      'Your foundation in React, TypeScript, and design systems gives you strong technical credibility. Stepping into a Staff Product Engineer role requires expanding from component-level execution to multi-team architecture decisions, measurable business-metric framing, and written technical strategy.',
    weeklyFocusRecommendation:
      'Dedicate two 90-minute deep-work blocks on Tuesday/Thursday mornings to system architecture case studies, and 3 hours over the weekend to shipping a visible cross-stack reference project.',
    skillGaps: [
      {
        skill: 'Multi-Team Technical Strategy (RFCs)',
        currentLevel: 'Feature-level specs',
        targetLevel: 'Org-wide RFC authorship & alignment',
        priority: 'High',
        rationale:
          'Staff engineers multiply teams through crisp technical trade-off documents that unblock multiple squads.',
      },
      {
        skill: 'Distributed Frontend & Edge Latency Architecture',
        currentLevel: 'Client SPA optimization',
        targetLevel: 'End-to-end caching, streaming, & observability',
        priority: 'High',
        rationale:
          'Modern product teams expect staff generalists to reason across browser rendering, API boundaries, and telemetry.',
      },
      {
        skill: 'Product & Revenue Metric Ownership',
        currentLevel: 'Delivery velocity focus',
        targetLevel: 'Activation, retention & cost-to-serve modeling',
        priority: 'Medium',
        rationale:
          'Staff product engineers connect architectural investments directly to customer conversion and engineering leverage.',
      },
      {
        skill: 'Executive Storytelling & Calibration',
        currentLevel: 'Team standups & PR reviews',
        targetLevel: 'VP/Founder technical briefings',
        priority: 'Foundational',
        rationale:
          'Clear upward communication ensures high-leverage engineering work gets funded and recognized.',
      },
    ],
    phases: [
      {
        phaseTitle: 'Phase 1: Architectural Framing & Narrative Reset',
        timeframe: 'Weeks 1–3',
        objective:
          'Audit past projects through a systems-and-business lens and establish repeatable RFC habits.',
        milestones: [
          {
            id: 'ms-1',
            title: 'Draft 2 retroactive architecture decision records',
            deliverable: 'Two 2-page ADRs documenting constraints, alternatives, and measured impact',
            estimatedHours: 6,
            category: 'Technical Writing',
            completed: true,
          },
          {
            id: 'ms-2',
            title: 'Instrument end-to-end Core Web Vitals & API latency baseline',
            deliverable: 'Latency breakdown memo with top 3 bottleneck proposals',
            estimatedHours: 8,
            category: 'Systems Craft',
            completed: true,
          },
          {
            id: 'ms-3',
            title: 'Rewrite resume experience around multi-team leverage',
            deliverable: 'Updated Staff-calibrated resume + 2-minute positioning pitch',
            estimatedHours: 4,
            category: 'Positioning',
            completed: false,
          },
        ],
      },
      {
        phaseTitle: 'Phase 2: Cross-Stack Proof & Technical Multiplication',
        timeframe: 'Weeks 4–7',
        objective:
          'Deliver one high-visibility cross-cutting initiative and formalize mentorship practices.',
        milestones: [
          {
            id: 'ms-4',
            title: 'Ship real-time streaming state & resilient error recovery pattern',
            deliverable: 'Production reference implementation + internal adoption guide',
            estimatedHours: 14,
            category: 'Architecture',
            completed: false,
          },
          {
            id: 'ms-5',
            title: 'Run structured architecture review clinic for 3+ peers',
            deliverable: 'Bi-weekly review notes & shared engineering checklist',
            estimatedHours: 6,
            category: 'Leadership',
            completed: false,
          },
          {
            id: 'ms-6',
            title: 'Publish external engineering write-up on UI systems trade-offs',
            deliverable: '1,200-word technical essay with benchmarks and diagrams',
            estimatedHours: 6,
            category: 'Authority',
            completed: false,
          },
        ],
      },
      {
        phaseTitle: 'Phase 3: Interview Calibration & Market Outreach',
        timeframe: 'Weeks 8–10',
        objective:
          'Validate readiness through structured system design & executive behavioral drills.',
        milestones: [
          {
            id: 'ms-7',
            title: 'Complete 4 timed frontend/product architecture mock interviews',
            deliverable: 'Annotated debrief notes on scaling, caching, and accessibility trade-offs',
            estimatedHours: 8,
            category: 'Interview Prep',
            completed: false,
          },
          {
            id: 'ms-8',
            title: 'Execute warm outreach to 6 engineering leaders at target firms',
            deliverable: 'Tailored coffee-chat notes referencing specific product challenges',
            estimatedHours: 4,
            category: 'Network',
            completed: false,
          },
        ],
      },
    ],
  },
  resumeInput: {
    bullets: `- Built reusable React component library used across 4 product squads and improved UI consistency.\n- Led migration from legacy webpack build to Vite, reducing local dev startup time significantly.\n- Worked with product managers and backend engineers to launch new customer analytics dashboard.`,
    jobDescription:
      'Staff Product Engineer: Lead end-to-end technical architecture across web surfaces, partner directly with Product and Design leadership on roadmap trade-offs, drive frontend performance and observability standards, and mentor senior engineers.',
  },
  resumeAnalysis: null,
  opportunities: [
    {
      id: 'opp-1',
      company: 'Linearity Labs',
      role: 'Staff Product Engineer',
      location: 'San Francisco / Hybrid',
      compensationRange: '$215k – $245k + Equity',
      stage: 'Interviewing',
      nextAction: 'System Architecture Panel Prep',
      nextActionDate: '2026-12-09',
      notes: 'Strong match on design systems and low-latency collaborative web canvas.',
    },
    {
      id: 'opp-2',
      company: 'Northstar Data',
      role: 'Principal UI Architect',
      location: 'Remote (US)',
      compensationRange: '$220k – $255k',
      stage: 'Applied',
      nextAction: 'Send tailored note to VP Engineering',
      nextActionDate: '2026-12-06',
      notes: 'Focused on high-density query workbench performance and streaming tables.',
    },
    {
      id: 'opp-3',
      company: 'Verve Systems',
      role: 'Staff Frontend Engineer, Platform',
      location: 'New York / Hybrid',
      compensationRange: '$210k – $240k',
      stage: 'Researching',
      nextAction: 'Read engineering blog on micro-frontend migration',
      nextActionDate: '2026-12-08',
      notes: 'Team recently open-sourced their telemetry SDK.',
    },
  ],
  studyLogs: [
    {
      id: 'log-1',
      date: '2026-12-03',
      topic: 'Drafted ADR for optimistic collaborative state sync',
      hours: 2.5,
      outcome: 'Completed edge-case failure matrix and shared for peer review',
    },
    {
      id: 'log-2',
      date: '2026-12-01',
      topic: 'Staff System Design: High-frequency telemetry grid',
      hours: 2.0,
      outcome: 'Mapped virtualization + WebWorker aggregation architecture',
    },
    {
      id: 'log-3',
      date: '2026-11-28',
      topic: 'Quantified build-pipeline & LCP improvements from Q3',
      hours: 1.5,
      outcome: 'Extracted concrete p95 latency metrics for portfolio narrative',
    },
  ],
  interviewHistory: [
    {
      id: 'int-1',
      date: '2026-12-02',
      targetRole: 'Staff Product Engineer',
      interviewType: 'System & Architecture',
      turnsCount: 3,
      avgScore: 4.3,
    },
  ],
};

export function loadWorkspaceState(): CareerWorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_WORKSPACE_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerWorkspaceState>;
    return {
      ...INITIAL_WORKSPACE_STATE,
      ...parsed,
      profile: {
        ...INITIAL_WORKSPACE_STATE.profile,
        ...(parsed.profile || {}),
      },
      resumeInput: {
        ...INITIAL_WORKSPACE_STATE.resumeInput,
        ...(parsed.resumeInput || {}),
      },
    };
  } catch {
    return INITIAL_WORKSPACE_STATE;
  }
}

export function saveWorkspaceState(state: CareerWorkspaceState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
